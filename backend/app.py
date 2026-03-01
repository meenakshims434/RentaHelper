from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

# Create instance folder if it doesn't exist
basedir = os.path.abspath(os.path.dirname(__file__))
instance_path = os.path.join(basedir, 'instance')
if not os.path.exists(instance_path):
    os.makedirs(instance_path)

# Use absolute path for database
db_path = os.path.join(instance_path, 'database.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ---------------- MODEL ----------------

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(100))
    role = db.Column(db.String(20))  # user or employee
    service = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    rating = db.Column(db.Float, default=0)
    feedback = db.Column(db.String(500))

with app.app_context():
    db.create_all()

# ---------------- USER REGISTER ----------------

@app.route('/register_user', methods=['POST'])
def register_user():
    data = request.json

    new_user = User(
        username=data['username'],
        password=data['password'],
        role="user"
    )

    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "User Registered Successfully"})

# ---------------- EMPLOYEE REGISTER ----------------

@app.route('/register_employee', methods=['POST'])
def register_employee():
    data = request.json

    new_employee = User(
        username=data['username'],
        password=data['password'],
        role="employee",
        service=data['service'],
        phone=data['phone']
    )

    db.session.add(new_employee)
    db.session.commit()

    return jsonify({"message": "Employee Registered Successfully"})

# ---------------- LOGIN ----------------

@app.route('/login', methods=['POST'])
def login():
    data = request.json

    user = User.query.filter_by(
        username=data['username'],
        password=data['password']
    ).first()

    if user:
        return jsonify({"role": user.role})
    else:
        return jsonify({"message": "Invalid Credentials"})

# ---------------- GET ALL USERS ----------------

@app.route('/users', methods=['GET'])
def get_users():
    users = User.query.filter_by(role="user").all()

    result = []
    for user in users:
        result.append({
            "id": user.id,
            "username": user.username,
            "role": user.role
        })

    return jsonify(result)

# ---------------- GET EMPLOYEES ----------------

@app.route('/employees', methods=['GET'])
def get_employees():
    employees = User.query.filter_by(role="employee").all()

    result = []
    for emp in employees:
        result.append({
            "username": emp.username,
            "service": emp.service,
            "phone": emp.phone,
            "rating": emp.rating,
            "feedback": emp.feedback
        })

    return jsonify(result)

# ---------------- GET ALL REGISTERED PEOPLE ----------------

@app.route('/all-people', methods=['GET'])
def get_all_people():
    """Returns both employees and registered users"""
    employees = User.query.filter_by(role="employee").all()
    users = User.query.filter_by(role="user").all()

    result = {
        "employees": [
            {
                "id": emp.id,
                "username": emp.username,
                "service": emp.service,
                "phone": emp.phone,
                "rating": emp.rating,
                "feedback": emp.feedback,
                "role": "employee"
            }
            for emp in employees
        ],
        "users": [
            {
                "id": user.id,
                "username": user.username,
                "role": "user"
            }
            for user in users
        ]
    }

    return jsonify(result)

# ---------------- ADD FEEDBACK ----------------

@app.route('/add_feedback', methods=['POST'])
def add_feedback():
    data = request.get_json()

    username = data.get('username')
    rating = data.get('rating')
    feedback = data.get('feedback')

    employee = User.query.filter_by(username=username, role="employee").first()

    if employee:
        employee.rating = rating
        employee.feedback = feedback
        db.session.commit()
        return jsonify({"message": "Feedback Added Successfully"}), 200

    return jsonify({"message": "Employee Not Found"}), 404

# ---------------- RUN APP ----------------

if __name__ == '__main__':
    app.run(debug=True)