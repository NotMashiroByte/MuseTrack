from flask import Flask, jsonify, request, send_from_directory, send_file
from flask_cors import CORS
import json
import time
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)  

UPLOAD_FOLDER = "UPLOAD_FOLDER"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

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
    print(data)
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
    return jsonify({"status": "deleted"})


@app.route("/change", methods=["POST"])
def change_data():
    try:
        frag = request.get_json()

        with open("storage.json", "r") as f:
            data = json.load(f)

        print(frag)
        for item in data:
            if item["id"] == frag["id"]:
                item["practice_time"] = frag["change"]
                break
            else:
                continue
        
        with open("storage.json", "w") as f:
            json.dump(data, f, indent=4)

        return jsonify({"status": "ok"})

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/upload", methods=["POST"])  #TODO secrurity problem: user can jsut send a file with the same name as anothr file that is already existing and overwrite it, also make sure that the user can only upload selected file types(pdf, png)
def upload_data():
    try:
        file = request.files["file"]
        id = int(request.form["id"])  # 🔥 kommt aus FormData

        if file.filename == "":
            return {"error": "no file"}, 400

        filename = secure_filename(file.filename)
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)

        data = load_data()

        for item in data:
            if item["id"] == id:
                item["file"] = filename  # 🔥 speichern!
                break

        save_data(data)

        return jsonify({"status": "uploaded", "file": filename})

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/files/<filename>")
def get_file(filename):
    return send_file(f"UPLOAD_FOLDER/{filename}")

app.run(debug=True)