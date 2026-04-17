from fastapi import FastAPI
from pydantic import BaseModel
from transformers import T5ForConditionalGeneration, T5Tokenizer
import torch

app = FastAPI()

MODEL_PATH = "./my_model"
tokenizer = T5Tokenizer.from_pretrained(MODEL_PATH)
model = T5ForConditionalGeneration.from_pretrained(MODEL_PATH)
model.eval()

class GenerateRequest(BaseModel):
    word: str

@app.get("/health")
def health():
    return { "status": "ok" }

@app.post("/generate")
def generate(req: GenerateRequest):
    word = req.word.strip().lower()
    input_text = f"Generate 4 sentences using the word '{word}'"

    inputs = tokenizer(input_text, return_tensors="pt", truncation=True)

    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=128,
            num_return_sequences=4,
            num_beams=4,
        )

    sentences = [tokenizer.decode(o, skip_special_tokens=True) for o in outputs]
    return { "sentences": sentences }