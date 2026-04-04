from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import time

app = Flask(__name__)
CORS(app)  

def load_data():
    try:
        with open("storage.json", "r") as f:
            return json.load(f)
    except:
        return []

def save_data(data):
    with open("storage.json", "w") as f:
        json.dump(data, f, indent=4)

@app.route("/")
def hello():
    return "online!!!"

@app.route("/view")
def view():
    with open("storage.json", "r") as f:
        data = json.load(f)
    return jsonify(data)



@app.route("/add",  methods=["POST"])
def add_data():
    new_item = request.json  # hier kommt das JSON an
    data = load_data()
    new_item["id"] = int(time.time() * 1000)
    data.append(new_item)
    save_data(data)
    return jsonify({"status": "ok"})

@app.route("/del", methods=["POST"])
def del_data():
    id_to_delete = request.json
    with open("storage.json", "r") as f:
        data = json.load(f)

    # filtern (alles behalten außer das gesuchte)
    data = [item for item in data if item["id"] != id_to_delete]

    
    with open("storage.json", "w") as f:
        json.dump(data, f, indent=4)


app.run(debug=True)