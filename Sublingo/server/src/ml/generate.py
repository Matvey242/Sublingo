import sys
import os
from transformers import T5ForConditionalGeneration, T5Tokenizer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.abspath(os.path.join(BASE_DIR, "../ai-model/my_model"))

tokenizer = T5Tokenizer.from_pretrained("google/flan-t5-small")
model = T5ForConditionalGeneration.from_pretrained(model_path, local_files_only=True)

word = sys.argv[1]

input_text = f"Generate 4 natural, non repeating sentences using the word '{word}'"

inputs = tokenizer(input_text, return_tensors="pt")

outputs = model.generate(
    **inputs,
    max_length=50,
    do_sample=True,
    top_k=50,
    top_p=0.95
)

result = tokenizer.decode(outputs[0], skip_special_tokens=True)

result = result.split('[')[0].strip()

print(result)