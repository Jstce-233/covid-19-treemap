
from flask import Flask, render_template, request, jsonify
import os
import json

app = Flask(__name__, template_folder=os.path.join(os.path.dirname(__file__), 'templates'))

# Load monthly COVID data
with open(os.path.join(os.path.dirname(__file__), '../data/covid_monthly_data.json'), 'r') as f:
    monthly_data = json.load(f)

# Store contact messages
contact_messages = []

@app.route('/')
def home():
    return render_template('home.html')

@app.route('/visualization')
def visualization():
    return render_template('visualization.html')

@app.route('/contact')
def contact():
    return render_template('contact.html')

@app.route('/api/contact', methods=['POST'])
def submit_contact():
    try:
        data = request.get_json()
        contact_messages.append({
            'name': data.get('name'),
            'email': data.get('email'),
            'message': data.get('message')
        })
        return jsonify({'success': True, 'message': f'Thank you {data.get("name")}! Your message was received.'})
    except Exception as e:
        return jsonify({'success': False, 'message': f'Error: {str(e)}'}), 400

@app.route('/api/covid-monthly', methods=['GET'])
def get_covid_monthly():
    return jsonify(monthly_data)

if __name__ == '__main__':
    app.run(port=5000)