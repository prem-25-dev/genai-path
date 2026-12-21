const EXTRAS = [
 {
  "n": 1,
  "name": "Introduction to Generative AI",
  "icon": "✨",
  "tagline": "What it is, how it learned, and how to talk to it.",
  "mocks": [
   {
    "title": "Written: training vs inference",
    "task": "A friend says: “Every time I chat with the bot, it learns from me and gets smarter.” Explain what is right and wrong.",
    "code": "Friend’s claim: chatting = training.\nBot answers in 2 seconds.\nIt does not know last week’s news.",
    "list": [
     "Defines training and inference",
     "Says a chat is inference and the model stays fixed",
     "Explains the knowledge cut-off",
     "Says new knowledge needs a new trained version"
    ],
    "answer": "Training is the long, costly stage where the model learns from data. Inference is using the trained model to answer. A chat is inference, so the model does not change while you talk. Within one chat it can use earlier messages as context, but that is not learning. The model does not know last week’s news because of its knowledge cut-off. To add new knowledge, developers train and release a new version."
   }
  ],
  "rules": [
   [
    "Output test",
    "New content = generative. Label = discriminative."
   ],
   [
    "Training vs inference",
    "Training changes the model. Inference uses it."
   ],
   [
    "Cut-off",
    "Models do not know events after training."
   ],
   [
    "Self-supervised",
    "Data creates its own labels (hide a word, predict it)."
   ],
   [
    "Prompt levers",
    "Task, context, role, format."
   ]
  ]
 },
 {
  "n": 2,
  "name": "Data Representation and Embeddings",
  "icon": "🔢",
  "tagline": "Words and pictures become numbers that carry meaning.",
  "mocks": [
   {
    "title": "Written: tokens, embeddings, sampling",
    "task": "Explain, in short points, the path from a typed sentence to a generated reply.",
    "code": "Input: “A tiny cat”\nOutput: “…sat on the mat.”\nUse: tokens, embeddings, next-token probability, sampling.",
    "list": [
     "Splits text into tokens with ids",
     "Embeddings put similar meanings close together",
     "Model outputs a probability for every next token",
     "Temperature/top-k/top-p control the choice",
     "Output is built one token at a time"
    ],
    "answer": "1) Tokenisation: the sentence is split into subword tokens, each with an integer id. 2) Embedding: every id becomes a vector, so similar meanings sit close together. 3) The model reads the vectors and outputs a probability for every possible next token. 4) Sampling picks one token, shaped by temperature (sharper or flatter), top-k (keep k best) and top-p (keep a probability total). 5) The chosen token is added to the text and the loop repeats, so the reply is built one token at a time."
   }
  ],
  "rules": [
   [
    "Token ≠ word",
    "One word can be several tokens. Limits and prices count tokens."
   ],
   [
    "Pixels",
    "Colour = 3 numbers per pixel (R, G, B)."
   ],
   [
    "Patches",
    "(image side ÷ patch side)² patches."
   ],
   [
    "Embedding",
    "Meaning becomes position. Close = similar."
   ],
   [
    "Temperature",
    "Low = safe, high = random. Must be positive."
   ]
  ]
 },
 {
  "n": 3,
  "name": "Transformer Architectures and Attention",
  "icon": "👀",
  "tagline": "How a model decides which words matter.",
  "mocks": [
   {
    "title": "Written: how a transformer reads a sentence",
    "task": "Explain, step by step, what happens to “Riya called Maya because she was worried”, and how “she” gets resolved.",
    "code": "Sentence: Riya called Maya because she was worried.\nWanted: path through the transformer and the role of attention.",
    "list": [
     "Tokenise and embed the words",
     "Positional encoding keeps order",
     "Self-attention scores relevance for every word",
     "Weights sum to 1 and blend values",
     "Several heads capture different relationships"
    ],
    "answer": "First the sentence is tokenised and each token becomes an embedding. Positional encoding is added so the model knows the order. In self-attention, each word forms a query and is matched against the keys of every other word to get relevance scores. The scores become weights that add up to 1, and the values are blended by those weights, giving a context-aware vector. For “she”, the weight lands on “Riya” (the one who was worried), not on the nearer name. Multiple heads run in parallel to catch different relationships, and the final block predicts the next token."
   }
  ],
  "rules": [
   [
    "Attention weights",
    "Positive, sum to 1, decided by relevance."
   ],
   [
    "Q, K, V",
    "Query = looking for. Key = offered for matching. Value = content."
   ],
   [
    "Order",
    "Bare attention is order-blind. Add positional encoding."
   ],
   [
    "Static vs contextual",
    "Static: one vector per word. Contextual: depends on the sentence."
   ],
   [
    "Designs",
    "Encoder understands, decoder generates, encoder-decoder translates."
   ]
  ]
 },
 {
  "n": 4,
  "name": "Prompt Engineering and Responsible AI",
  "icon": "💬",
  "tagline": "Steer the model with words, then check what it says.",
  "mocks": [
   {
    "title": "Written: fix a weak prompt",
    "task": "A student asks an AI “Explain recursion” and gets a long, confusing answer with an invented book citation. Improve the prompt and explain two risks.",
    "code": "Prompt: “Explain recursion.”\nOutput: 600 words of jargon. Cites “Dr. Hale’s Recursion Handbook, p. 88”.",
    "list": [
     "Rewrites the prompt using RCTO",
     "Names the output format and length",
     "Identifies the citation as a possible hallucination",
     "Says to verify against a trusted source",
     "Refines one change at a time"
    ],
    "answer": "Better prompt: “You are a patient teacher (Role). I am a first-year student who knows loops but not recursion (Context). Explain recursion with one everyday example (Task). Use 3 short bullet points under 80 words, no citations (Output).” Risks: the citation could be a hallucination (fluent but unverifiable), so I would check it in a library or trusted site. Also the model can be confidently wrong. I would refine one thing per round (audience, then length, then format) and stop when the answers are reliably clear."
   }
  ],
  "rules": [
   [
    "RCTO",
    "Role, Context, Task, Output format."
   ],
   [
    "Patterns",
    "Zero-shot asks, few-shot shows, chain-of-thought thinks."
   ],
   [
    "Refine",
    "Diagnose, change one thing, compare."
   ],
   [
    "Window",
    "Fixed token budget. Oldest content drops silently."
   ],
   [
    "Responsible",
    "Consent, disclosure, licensed data, human in the loop."
   ]
  ]
 },
 {
  "n": 5,
  "name": "Building Applications with Generative AI",
  "icon": "🛠️",
  "tagline": "Call a model from code and trust the result only after checking.",
  "mocks": [
   {
    "title": "Written: design a safe integration",
    "task": "A shop wants an app that reads a customer review and returns sentiment, rating (1 to 5) and recommend (true/false). Describe the steps and how you protect against bad output.",
    "code": "Input: “Fast delivery but the box was dented.”\nWanted output keys: sentiment, rating, recommend.\nMention: messages, JSON mode, validation, errors.",
    "list": [
     "System message names keys, types and forbids extra text",
     "Uses JSON mode and low temperature",
     "Parses with json.loads",
     "Validates keys, types and allowed values",
     "Handles errors: retry transient, fail safely"
    ],
    "answer": "1) Build messages: system holds the rules (“Return ONLY a JSON object with keys sentiment (positive/negative/mixed), rating (integer 1–5), recommend (boolean)”), user holds the review. 2) Call the API with JSON mode on and temperature 0. 3) Parse the reply with json.loads. 4) Validate: all three keys present, correct types, sentiment in the allowed set, rating within 1–5. If validation fails, return a safe error or retry once. 5) Wrap the call so transient errors (429, 500, 503, timeouts) are retried with exponential backoff and jitter up to a cap, while 400/401 are not retried; log failures and show a friendly message. Keep the API key in an environment variable."
   }
  ],
  "rules": [
   [
    "API parts",
    "Endpoint, body, parameters, response."
   ],
   [
    "Roles",
    "System = rules, user = ask, assistant = reply. Code resends history."
   ],
   [
    "JSON",
    "Name keys, forbid extra text, turn on JSON mode."
   ],
   [
    "Validate",
    "Present, right type, allowed value."
   ],
   [
    "Errors",
    "Retry 429/5xx with backoff. Do not retry 400/401."
   ]
  ]
 }
];
