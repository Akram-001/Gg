from flask import Flask, request, jsonify
import os

app = Flask(__name__)

@app.route("/")
def home():
    return "AI Video SaaS Running"

@app.route("/split", methods=["POST"])
def split_video():
    url = request.json["url"]

    # اسم ثابت للفيديو
    input_file = "video.mp4"

    # تحميل الفيديو بشكل صحيح
    os.system(f'yt-dlp -f "bestvideo+bestaudio" --merge-output-format mp4 -o "{input_file}" "{url}"')

    # تأكد الملف موجود
    if not os.path.exists(input_file):
        return jsonify({"status": "error", "message": "download failed"})

    # تقسيم الفيديو
    os.system(f'ffmpeg -i {input_file} -c copy -map 0 -f segment -segment_time 90 out_%03d.mp4')

    return jsonify({"status": "done"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000)
