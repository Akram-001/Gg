from flask import Flask, request, jsonify
import uuid
import os

from queue import Queue
from worker import process_video

app = Flask(__name__)

jobs = {}

@app.route("/")
def home():
    return {"status": "running"}

# إنشاء job
@app.route("/split", methods=["POST"])
def split():
    data = request.get_json()

    if not data or "url" not in data:
        return {"error": "missing url"}, 400

    job_id = str(uuid.uuid4())
    url = data["url"]

    # إدخال في queue
    job = queue.enqueue(process_video, url, job_id)

    jobs[job_id] = {
        "status": "processing",
        "rq_id": job.id
    }

    return {
        "job_id": job_id,
        "status": "queued"
    }

# متابعة الحالة
@app.route("/status/<job_id>")
def status(job_id):
    if job_id not in jobs:
        return {"error": "not found"}, 404

    return jobs[job_id]


# تحميل الملفات
@app.route("/download/<filename>")
def download(filename):
    path = f"/tmp/{filename}"

    if not os.path.exists(path):
        return {"error": "not found"}, 404

    with open(path, "rb") as f:
        return f.read(), 200, {
            "Content-Type": "video/mp4"
        }

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000)
