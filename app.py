from flask import Flask, request, jsonify
import os

app = Flask(__name__)

@app.route("/")
def home():
    return "AI Video SaaS Running"

@app.route("/split", methods=["POST"])
def split_video():
    url = request.json["url"]

    os.system(f"yt-dlp {url} -o video.mp4")
    os.system("ffmpeg -i video.mp4 -c copy -map 0 -segment_time 90 -f segment out_%03d.mp4")

    return jsonify({"status": "done"})

if __name__ == "__main__":
    app.run()
