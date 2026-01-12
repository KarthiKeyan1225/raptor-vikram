from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
import os
from dotenv import load_dotenv

import requests

# ====================================
# 🔹 Load environment variables
# ====================================
load_dotenv()

app = Flask(__name__)
CORS(app)

# ====================================
# 🔹 Initialize OpenRouter-compatible OpenAI client
# ====================================
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY")
)

# ====================================
# 🧠 ROUTE 1: Generate Lesson Content
# ====================================
@app.route("/generate", methods=["POST"])
def generate_lesson():
    data = request.get_json(force=True)
    topic = (data.get("topic") or "").strip()
    grade_raw = (data.get("grade") or "").strip()

    if not topic or not grade_raw:
        return jsonify({"error": "Missing topic or grade"}), 400

    # try to parse grade as int when possible, otherwise leave as string (e.g., "KG", "Kindergarten")
    grade_int = None
    try:
        grade_int = int(grade_raw)
    except Exception:
        grade_int = None

    # Create a short human-friendly grade-level label for the model
    if grade_int is not None:
        if 1 <= grade_int <= 2:
            grade_label = "Grade K–2 (early primary)"
        elif 3 <= grade_int <= 5:
            grade_label = "Grade 3–5 (upper primary)"
        elif 6 <= grade_int <= 8:
            grade_label = "Grade 6–8 (middle school)"
        elif 9 <= grade_int <= 10:
            grade_label = "Grade 9–10 (early high school)"
        elif 11 <= grade_int <= 12:
            grade_label = "Grade 11–12 (late high school)"
        else:
            grade_label = f"Grade {grade_raw}"
    else:
        # fallback for non-numeric grade names like "KG", "Pre-K", or "Nursery"
        grade_label = f"Grade {grade_raw}"

    # Detailed prompt instructing the model to adapt to the grade level
    prompt = f"""
You are an experienced, creative school teacher and educational content designer.
Prepare an engaging LESSON CONTENT on the topic: "{topic}" for {grade_label}.

Requirements (must include all sections and adapt tone, vocabulary and depth to the grade level):
1. Title: a short catchy lesson title.
2. Learning Objectives: 3 simple, measurable objectives appropriate to the grade.
3. Explanation: a clear multi-paragraph explanation of the topic. 
   - For early grades (KG–2): use short sentences, simple words, analogies and lots of concrete examples.
   - For grades 3–5: include slightly more detail, one simple diagram suggestion, and a relatable real-life example.
   - For grades 6–8: include an age-appropriate definition, one illustrative example, and one short step-by-step process if relevant.
   - For grades 9–12: include deeper conceptual explanation, one mini worked example, and mention common misconceptions.
4. Key Terms & Definitions: list 6–8 important words and short kid-friendly definitions (adapt vocabulary difficulty to grade).
5. Real-life Examples: 2–4 examples showing how the idea appears in everyday life (grade-appropriate).
6. Classroom Activities / Hands-on Exercise(s): Provide 2 activities (one quick 5–10 minute warm-up + one 20–30 minute group or individual activity). Include materials and step-by-step instructions.
7. Assessment / Quick Quiz: 5 short questions (mix of MCQ and short answer) with answers and approximate marks.
8. Differentiation / Extension: one suggestion to simplify (for struggling learners) and one extension activity (for advanced learners).
9. Visual Aid Suggestions: list 1–2 simple diagrams / charts / drawings the teacher can draw on board (describe them).
10. Short Summary: 3–4 bullet points that reinforce the main idea.
11. Tone & Readability: keep sentences and words appropriate to the grade. Use examples, analogies and clear structure.
12. Safety & Accessibility: mention any safety notes if activities involve materials (e.g., scissors, heat) and one accessibility tip (e.g., alternative ways to participate).

Output format: return each numbered section with a clear heading (Title, Learning Objectives, Explanation, Key Terms & Definitions, Real-life Examples, Activities, Assessment, Differentiation, Visual Aids, Summary, Safety & Accessibility).

Keep the entire lesson concise but complete (aim to be thorough while staying classroom-friendly).
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an expert educational content creator and classroom teacher."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=1400,
            temperature=0.2,   # lower temperature for consistent educational output
        )

        lesson = response.choices[0].message.content.strip()
        return jsonify({
            "lesson": lesson,
            "grade_label": grade_label,
            "topic": topic
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500



# ====================================
# 🧠 ROUTE 2: Generate Quiz
# ====================================
@app.route("/generate_quiz", methods=["POST"])
def generate_quiz():
    data = request.get_json()
    content = data.get("content", "").strip()
    num_questions = data.get("num_questions", 5)
    marks = int(data.get("marks", 1))
    quiz_type = data.get("quiz_type", "short_answer").lower()

    if not content:
        return jsonify({"error": "Missing quiz topic or content"}), 400

    # 🧠 Adjust format rules based on quiz type
    if quiz_type == "multiple_choice":
        question_format = "Each question should have 4 options (A, B, C, D) and clearly mark the correct answer in the answer key."
    elif quiz_type == "true_false":
        question_format = "Each question should be a True or False statement."
    elif quiz_type == "fill_in_the_blank":
        question_format = "Each question should be a fill-in-the-blank sentence."
    else:
        question_format = "Each question should be short answer type (1-2 sentences)."

    # 🧠 Difficulty logic based on marks
    if marks == 1:
        difficulty = "Easy level: direct, factual, recall-based questions."
    elif 2 <= marks <= 3:
        difficulty = "Moderate level: require understanding, explanation, or small reasoning."
    else:
        difficulty = "Difficult level: require analysis, application, multi-step thinking, or deeper conceptual understanding."

    # ---------------- PROMPT ----------------
    prompt = f"""
You are a professional school quiz generator.

Create **{num_questions} questions** based on the content below.  
**Each question carries {marks} marks**, so adjust the difficulty accordingly.

### Difficulty Rule:
{difficulty}

### Question Format Rule:
{question_format}

### Output Requirements:
1. First list **all questions only**, numbered Q1, Q2, etc.
2. After all questions, add a section titled **"Answer Key"**.
3. Under Answer Key, list answers in order like:
   1. <answer>
   2. <answer>

### QUIZ TYPE:
{quiz_type.replace('_',' ')}

### CONTENT / TOPIC:
{content}

### Example Format (Just structure, not content):

Q1. What is the capital of France?
A) Berlin
B) Madrid
C) Paris
D) Rome

Q2. Which gas do plants absorb during photosynthesis?
A) Oxygen
B) Carbon Dioxide
C) Nitrogen
D) Hydrogen

**Answer Key:**
1. C) Paris
2. B) Carbon Dioxide
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an expert school quiz generator. Follow difficulty rules strictly."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=1200,
        )

        quiz = response.choices[0].message.content.strip()
        return jsonify({"quiz": quiz})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 🧩 ROUTE 3: Check API Key (Optional Debug)
# ====================================
@app.route("/check_api", methods=["GET"])
def check_api():
    """Quick check to verify API key works."""
    try:
        response = client.models.list()
        return jsonify({"status": "API Key valid ✅", "models": [m.id for m in response.data[:3]]})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ====================================
# 🚀 Run Flask App
# ====================================
if __name__ == "__main__":
    app.run(debug=True)
