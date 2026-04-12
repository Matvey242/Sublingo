from fastapi import FastAPI
from transformers import T5ForConditionalGeneration, T5Tokenizer

app = FastAPI()

tokenizer = T5Tokenizer.from_pretrained("google/flan-t5-small")
model = T5ForConditionalGeneration.from_pretrained("./my_model")

@app.post("/generate")
def generate(data: dict):
    word = data["word"]

    input_text = f"Generate 4 sentences using the word '{word}'"

    inputs = tokenizer(input_text, return_tensors="pt")
    outputs = model.generate(**inputs, max_length=50)

    text = tokenizer.decode(outputs[0], skip_special_tokens=True)

    return {"text": text}