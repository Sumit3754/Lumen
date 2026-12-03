'use strict';

/**
 * Seed lesson content, keyed by module code.
 * Every video URL below was checked to exist (YouTube oEmbed) before being added.
 */

const yt = (id) => `https://www.youtube.com/watch?v=${id}`;

const LESSONS = {
  // ═══════════════════════════ DATA ANALYTICS ═══════════════════════════════
  'da-excel-fundamentals': [
    {
      title: 'Formulas, cell references and core functions',
      duration_minutes: 15,
      video_url: yt('Vl0H-qTclOg'),
      content: `## Why Excel still matters
Most business data still lives in spreadsheets. Analysts use Excel to clean data quickly, sanity-check numbers and share results with non-technical teams.

## Formulas and references
Every formula starts with \`=\`. A **relative reference** like \`A2\` shifts when copied; an **absolute reference** like \`$A$2\` stays fixed.

| Reference | Copied one row down becomes |
|---|---|
| \`A2\` | \`A3\` |
| \`$A$2\` | \`$A$2\` |
| \`A$2\` | \`A$2\` (row locked) |

## Functions you will use daily
- \`=SUM(B2:B100)\` — total of a range
- \`=AVERAGE(B2:B100)\` — arithmetic mean
- \`=COUNTIF(C2:C100, "Paid")\` — count rows that match a condition
- \`=SUMIFS(D2:D100, C2:C100, "Paid", B2:B100, ">=1000")\` — sum with several conditions
- \`=IF(D2>1000, "Large", "Small")\` — branch on a condition

## Lookups
\`=XLOOKUP(E2, Customers[ID], Customers[Name], "Not found")\` finds a value in one column and returns the matching value from another. It replaces the older \`VLOOKUP\`, which breaks when columns are inserted.

### Key takeaways
- Lock references with \`$\` when copying formulas that point at a fixed cell.
- Prefer \`SUMIFS\`/\`COUNTIFS\` over manual filtering.
- Use \`XLOOKUP\` instead of \`VLOOKUP\` for safer lookups.`,
    },
    {
      title: 'PivotTables and descriptive statistics',
      duration_minutes: 15,
      video_url: yt('xxpc-HPKN28'),
      content: `## PivotTables: summaries in seconds
A PivotTable groups and aggregates rows without formulas. Select your data (ideally formatted as a Table with **Ctrl + T**) and choose **Insert → PivotTable**.

- **Rows**: the category you group by (e.g. Region)
- **Columns**: an optional second split (e.g. Year)
- **Values**: the number you aggregate (Sum of Sales, Count of Orders)
- **Filters**: limit the whole pivot (e.g. only 2025)

## Descriptive statistics
Before any analysis, describe the data:

| Measure | Excel | Tells you |
|---|---|---|
| Mean | \`=AVERAGE()\` | typical value, sensitive to outliers |
| Median | \`=MEDIAN()\` | middle value, robust to outliers |
| Mode | \`=MODE.SNGL()\` | most frequent value |
| Standard deviation | \`=STDEV.S()\` | how spread out values are |
| Min / Max | \`=MIN()\` / \`=MAX()\` | range and possible data errors |

**Example:** salaries of 40k, 42k, 45k, 47k and 400k have a mean of 114.8k but a median of 45k. The median describes the "typical" employee far better here.

## Cleaning checklist
1. Remove duplicates (**Data → Remove Duplicates**).
2. Trim stray spaces with \`=TRIM()\`.
3. Make sure numbers are stored as numbers, not text.
4. Check min/max for impossible values (negative ages, future dates).

### Key takeaways
- Pivot first, chart second.
- Report the median when the data is skewed.`,
    },
  ],

  'da-sql-analysis': [
    {
      title: 'SELECT, WHERE and ORDER BY',
      duration_minutes: 15,
      video_url: yt('HXV3zeQKqGY'),
      content: `## Reading data with SELECT
SQL (Structured Query Language) asks questions of relational databases. A table is a set of rows; every row has the same columns.

\`\`\`sql
SELECT customer_id, name, city
FROM customers;
\`\`\`

Use \`SELECT *\` only to explore — in reports, name the columns you need.

## Filtering with WHERE
\`\`\`sql
SELECT order_id, amount, status
FROM orders
WHERE status = 'paid'
  AND amount >= 1000
  AND order_date >= '2025-01-01';
\`\`\`

Useful operators: \`=\`, \`<>\`, \`>\`, \`BETWEEN\`, \`IN ('a','b')\`, \`LIKE 'Mum%'\`, \`IS NULL\`.

> \`NULL\` means "unknown". \`amount = NULL\` is never true — always write \`amount IS NULL\`.

## Sorting and limiting
\`\`\`sql
SELECT name, total_spent
FROM customers
ORDER BY total_spent DESC
LIMIT 10;
\`\`\`

## Order of execution
SQL is written \`SELECT → FROM → WHERE → ORDER BY\` but runs as **FROM → WHERE → SELECT → ORDER BY**. That is why a column alias created in SELECT cannot be used in WHERE.

### Key takeaways
- Filter early with WHERE to keep results small.
- Use \`IS NULL\`, never \`= NULL\`.`,
    },
    {
      title: 'GROUP BY, aggregates and JOINs',
      duration_minutes: 20,
      content: `## Aggregating with GROUP BY
\`\`\`sql
SELECT city, COUNT(*) AS customers, AVG(total_spent) AS avg_spent
FROM customers
GROUP BY city
HAVING COUNT(*) >= 50
ORDER BY avg_spent DESC;
\`\`\`

- \`WHERE\` filters **rows** before grouping.
- \`HAVING\` filters **groups** after aggregation.

## Joining tables
Data is split across tables and linked by keys.

\`\`\`sql
SELECT o.order_id, c.name, o.amount
FROM orders AS o
INNER JOIN customers AS c
  ON c.customer_id = o.customer_id;
\`\`\`

| Join | Returns |
|---|---|
| \`INNER JOIN\` | only rows that match in both tables |
| \`LEFT JOIN\` | every row from the left table, NULLs where there is no match |
| \`FULL OUTER JOIN\` | all rows from both sides |

**Find customers who never ordered:**
\`\`\`sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL;
\`\`\`

## Common mistake: row explosion
Joining a customer to many orders repeats the customer once per order. Aggregate *after* the join, or you will double-count.

### Key takeaways
- WHERE before grouping, HAVING after.
- LEFT JOIN + \`IS NULL\` finds things that are missing.`,
    },
  ],

  'da-python-analytics': [
    {
      title: 'Python essentials for analysts',
      duration_minutes: 15,
      content: `## Why Python for analytics
Python automates work that is painful in spreadsheets: combining many files, repeating a report every week, or handling millions of rows.

## The core building blocks
\`\`\`python
revenue = 125000          # int
growth = 0.08             # float
region = "North"          # str
regions = ["North", "South", "East"]          # list
targets = {"North": 130000, "South": 90000}   # dict
\`\`\`

## Loops and conditions
\`\`\`python
for r in regions:
    target = targets.get(r, 0)
    if target == 0:
        print(f"{r}: no target set")
    else:
        print(f"{r}: target {target:,}")
\`\`\`

## Functions keep work reusable
\`\`\`python
def pct_change(old, new):
    """Percentage change from old to new."""
    if old == 0:
        return None
    return (new - old) / old * 100

pct_change(100, 125)  # 25.0
\`\`\`

## Notebooks
Jupyter or Google Colab let you run code cell by cell and see results immediately — ideal for exploration. Move finished logic into \`.py\` files so it can be scheduled.

### Key takeaways
- Lists hold ordered items; dicts map keys to values.
- Wrap repeated logic in functions with clear names.`,
    },
    {
      title: 'pandas: load, clean and summarise data',
      duration_minutes: 20,
      video_url: yt('vmEHCJofslg'),
      content: `## DataFrames
pandas represents a table as a **DataFrame**: labelled columns, indexed rows.

\`\`\`python
import pandas as pd

df = pd.read_csv("sales.csv", parse_dates=["order_date"])
df.head()        # first rows
df.info()        # column types and missing values
df.describe()    # numeric summary
\`\`\`

## Selecting and filtering
\`\`\`python
paid = df[df["status"] == "paid"]
big_north = df[(df["region"] == "North") & (df["amount"] > 1000)]
\`\`\`

## Cleaning
\`\`\`python
df = df.drop_duplicates()
df["region"] = df["region"].str.strip().str.title()
df["amount"] = df["amount"].fillna(0)
\`\`\`

## Group and aggregate
\`\`\`python
summary = (
    df.groupby("region")
      .agg(orders=("order_id", "count"), revenue=("amount", "sum"))
      .sort_values("revenue", ascending=False)
)
\`\`\`

This is the pandas equivalent of a PivotTable or SQL \`GROUP BY\`.

## Export
\`\`\`python
summary.to_excel("regional_summary.xlsx")
\`\`\`

### Key takeaways
- Always run \`info()\` first to spot wrong types and missing values.
- Combine conditions with \`&\` and \`|\`, wrapping each in brackets.`,
    },
  ],

  'da-powerbi': [
    {
      title: 'Power BI: from data to your first report',
      duration_minutes: 15,
      video_url: yt('TmhQCQr_DCA'),
      content: `## What Power BI does
Power BI turns raw data into interactive dashboards that update when the data does. It has three parts:

1. **Power Query** — connect to and clean data (Excel, CSV, SQL, web).
2. **Data model** — tables and the relationships between them.
3. **Report canvas** — visuals, filters and pages.

## Getting data in
**Home → Get data → Excel workbook**, pick your sheets, then choose **Transform data** to clean in Power Query: remove blank rows, fix column types, split columns, and rename steps clearly. Every step is recorded and replays automatically on refresh.

## Building visuals
- **Card** — one headline number (total revenue).
- **Clustered column** — compare categories.
- **Line chart** — trends over time.
- **Table / matrix** — detail with drill-down.
- **Slicer** — lets viewers filter the page.

## Design rules for readable dashboards
- Put the most important number top-left.
- One question per visual; give each a clear title.
- Use colour to highlight, not decorate.
- Keep a page to 5–7 visuals.

### Key takeaways
- Clean data in Power Query, not in the source file.
- Every visual should answer a specific business question.`,
    },
    {
      title: 'Data modelling and DAX measures',
      duration_minutes: 20,
      content: `## Star schema
Good models separate **fact** tables (events: orders, payments) from **dimension** tables (who/what/when: customers, products, dates). Facts sit in the middle, dimensions around them — a *star*. Relationships are usually one-to-many from the dimension to the fact.

## Measures vs calculated columns
- A **calculated column** is computed row by row and stored.
- A **measure** is computed on the fly for whatever filters are active. Prefer measures for totals and ratios.

## Essential DAX
\`\`\`
Total Revenue = SUM(Sales[Amount])

Orders = COUNTROWS(Sales)

Average Order Value = DIVIDE([Total Revenue], [Orders])

Revenue North = CALCULATE([Total Revenue], Customers[Region] = "North")

Revenue LY = CALCULATE([Total Revenue], SAMEPERIODLASTYEAR('Date'[Date]))
\`\`\`

\`DIVIDE\` safely returns blank instead of an error when dividing by zero. \`CALCULATE\` changes the filter context — it is the most important function in DAX.

## A proper date table
Time-intelligence functions need a continuous date table marked as the model's **Date table**.

### Key takeaways
- Build a star schema; avoid one giant flat table.
- Write measures, reuse them inside other measures.`,
    },
  ],

  'da-ml-basics': [
    {
      title: 'What machine learning is (and is not)',
      duration_minutes: 15,
      video_url: yt('i_LwzRVP7bg'),
      content: `## The idea
Machine learning finds patterns in historical data and uses them to make predictions on new data — without hand-writing every rule.

## Types of learning
| Type | Data | Example |
|---|---|---|
| Supervised – regression | inputs + numeric label | predict house price |
| Supervised – classification | inputs + category label | will this customer churn? |
| Unsupervised – clustering | inputs only | segment customers into groups |

## Key vocabulary
- **Features**: the input columns (age, plan, monthly spend).
- **Label / target**: what you want to predict (churned: yes/no).
- **Training set**: data the model learns from.
- **Test set**: held-back data used to check it generalises.

## Overfitting
A model that memorises the training data scores brilliantly in training and poorly on new data. Always evaluate on data the model has not seen.

## When not to use ML
If a simple rule or SQL query answers the question, use that. ML is worth it when patterns are too complex to write by hand and you have enough good data.

### Key takeaways
- Regression predicts numbers; classification predicts categories.
- Judge models on the test set, never the training set.`,
    },
    {
      title: 'Your first model with scikit-learn',
      duration_minutes: 20,
      content: `## The workflow
1. Load and clean data.
2. Split into train and test sets.
3. Fit a model on the training set.
4. Evaluate on the test set.

\`\`\`python
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

df = pd.read_csv("customers.csv")
X = df[["tenure_months", "monthly_spend", "support_tickets"]]
y = df["churned"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = LogisticRegression(max_iter=1000)
model.fit(X_train, y_train)

pred = model.predict(X_test)
print(accuracy_score(y_test, pred))
print(classification_report(y_test, pred))
\`\`\`

## Beyond accuracy
If only 5% of customers churn, a model that always predicts "no churn" is 95% accurate and useless. Look at:
- **Precision** — of those flagged, how many really churned?
- **Recall** — of those who churned, how many did we catch?

## Baseline first
Compare against a simple baseline (e.g. "predict the majority class"). A model only matters if it beats the baseline.

### Key takeaways
- \`stratify=y\` keeps class balance the same in train and test.
- Use precision and recall for imbalanced problems.`,
    },
  ],

  'da-capstone': [
    {
      title: 'Planning an end-to-end analytics project',
      duration_minutes: 15,
      content: `## Start with the question
A strong capstone answers one clear business question, for example: *"Which customer segments drive repeat purchases, and what should marketing do about it?"*

## Project stages
1. **Define** — the question, the audience, and how success is measured.
2. **Collect** — use SQL to extract data from the source tables.
3. **Clean** — handle duplicates, missing values and wrong types in Python.
4. **Analyse** — descriptive statistics, segments, trends; optionally a simple model.
5. **Visualise** — a Power BI dashboard for the audience.
6. **Recommend** — 2–3 concrete actions backed by numbers.

## Scope it to two weeks
Pick one dataset, one question, one dashboard. A finished small project beats an unfinished ambitious one.

## Document as you go
Keep a README with: data source, cleaning steps, assumptions, and how to reproduce the results.

### Key takeaways
- Every chart should support a recommendation.
- Write down assumptions — reviewers will ask about them.`,
    },
    {
      title: 'Presenting insights and building your portfolio',
      duration_minutes: 15,
      content: `## Structure your presentation
Use **situation → complication → resolution**:
- *Situation*: what the business is trying to do.
- *Complication*: what the data revealed.
- *Resolution*: what you recommend, with the expected impact.

## Lead with the answer
Open with the recommendation, then show the evidence. Executives may only read your first slide.

## Make numbers meaningful
"Repeat customers spend 3.2× more per year" is stronger than "mean annual spend: 18,400 vs 5,750".

## Portfolio checklist
- Public GitHub repository with a clear README and screenshots.
- SQL queries and notebooks that run from a clean start.
- A published dashboard link or a short video walkthrough.
- A one-page summary written for a non-technical reader.

### Key takeaways
- Answer first, evidence second.
- Your portfolio should let a recruiter understand the project in two minutes.`,
    },
  ],

  // ═══════════════════════════════ AI BOOTCAMP ══════════════════════════════
  'ai-python-refresher': [
    {
      title: 'Python data structures and comprehensions',
      duration_minutes: 15,
      video_url: yt('rfscVS0vtbw'),
      content: `## Core collections
| Type | Ordered | Mutable | Typical use |
|---|---|---|---|
| \`list\` | yes | yes | sequences of items |
| \`tuple\` | yes | no | fixed records, dict keys |
| \`dict\` | insertion order | yes | key → value lookups |
| \`set\` | no | yes | unique items, membership tests |

## Comprehensions
\`\`\`python
squares = [n * n for n in range(10)]
evens = [n for n in range(20) if n % 2 == 0]
word_lengths = {w: len(w) for w in ["model", "token", "embedding"]}
\`\`\`

## Unpacking and enumerate
\`\`\`python
for i, (name, score) in enumerate([("a", 0.9), ("b", 0.7)], start=1):
    print(i, name, score)
\`\`\`

## Functions with defaults and keyword arguments
\`\`\`python
def normalise(values, low=0.0, high=1.0):
    vmin, vmax = min(values), max(values)
    span = vmax - vmin or 1
    return [low + (v - vmin) / span * (high - low) for v in values]
\`\`\`

## Virtual environments
Create one per project so package versions do not clash:
\`\`\`bash
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\\Scripts\\activate
pip install numpy pandas
\`\`\`

### Key takeaways
- Use sets for fast membership checks.
- Comprehensions are clearer than manual append loops for simple transforms.`,
    },
    {
      title: 'NumPy arrays and vectorised thinking',
      duration_minutes: 15,
      content: `## Why NumPy
Machine-learning libraries are built on NumPy arrays: fixed-type, n-dimensional, and processed in fast compiled code.

\`\`\`python
import numpy as np

x = np.array([1.0, 2.0, 3.0])
X = np.random.rand(100, 3)     # 100 rows, 3 features
X.shape                        # (100, 3)
\`\`\`

## Vectorisation instead of loops
\`\`\`python
# slow, pure Python
total = sum(v * 2 for v in values)

# fast, vectorised
arr = np.array(values)
total = (arr * 2).sum()
\`\`\`

## Broadcasting
Operations stretch smaller arrays across larger ones:
\`\`\`python
X_centered = X - X.mean(axis=0)     # subtract each column's mean
X_scaled = X_centered / X.std(axis=0)
\`\`\`

## Matrix multiplication
\`\`\`python
W = np.random.randn(3, 1)
y_hat = X @ W     # (100,3) @ (3,1) -> (100,1)
\`\`\`
This single line is the heart of linear models and neural network layers.

### Key takeaways
- \`axis=0\` works down columns, \`axis=1\` across rows.
- Replace Python loops over numbers with array operations.`,
    },
  ],

  'ai-ml-foundations': [
    {
      title: 'The machine learning workflow',
      duration_minutes: 20,
      video_url: yt('7eh4d6sabA0'),
      content: `## From problem to model
1. **Frame** the problem: regression, classification or clustering?
2. **Collect and clean** data; split off a test set early.
3. **Engineer features**: scale numbers, encode categories.
4. **Train** candidate models.
5. **Validate** with cross-validation and tune hyperparameters.
6. **Test** once on the held-out set.
7. **Deploy and monitor**.

## Bias–variance trade-off
- **High bias (underfitting)**: model too simple, poor on train and test.
- **High variance (overfitting)**: great on train, poor on test.
Fixes for overfitting: more data, simpler model, regularisation, early stopping.

## Cross-validation
\`\`\`python
from sklearn.model_selection import cross_val_score
from sklearn.ensemble import RandomForestClassifier

scores = cross_val_score(RandomForestClassifier(), X, y, cv=5, scoring="f1")
print(scores.mean(), scores.std())
\`\`\`
K-fold cross-validation trains k times on different splits, giving a more reliable estimate than one split.

## Data leakage
Leakage happens when information from the test set or the future leaks into training — e.g. scaling with statistics computed on the full dataset. Fit preprocessing on training data only (scikit-learn \`Pipeline\` does this for you).

### Key takeaways
- Touch the test set exactly once.
- Use pipelines to prevent leakage.`,
    },
    {
      title: 'Core algorithms and evaluation metrics',
      duration_minutes: 20,
      content: `## Algorithms to know
| Algorithm | Good for | Notes |
|---|---|---|
| Linear / logistic regression | baselines, interpretability | needs scaled features |
| Decision tree | readable rules | overfits easily |
| Random forest | strong tabular default | averages many trees |
| Gradient boosting (XGBoost, LightGBM) | top tabular accuracy | needs tuning |
| k-means | clustering | choose k with the elbow method |

## Classification metrics
- **Accuracy** — correct / total; misleading when classes are imbalanced.
- **Precision** — TP / (TP + FP): how trustworthy a positive prediction is.
- **Recall** — TP / (TP + FN): how many positives we catch.
- **F1** — harmonic mean of precision and recall.
- **ROC-AUC** — ranking quality across all thresholds.

## Regression metrics
- **MAE** — average absolute error, in the target's units.
- **RMSE** — penalises large errors more.
- **R²** — share of variance explained.

## Choosing the threshold
A fraud model may favour recall (catch more fraud) while a spam filter favours precision (never hide real email). The business cost of each error decides.

### Key takeaways
- Start with a simple baseline, then try tree ensembles.
- Pick metrics from the cost of mistakes, not habit.`,
    },
  ],

  'ai-deep-learning': [
    {
      title: 'Neural networks from the ground up',
      duration_minutes: 20,
      video_url: yt('aircAruvnKk'),
      content: `## A neuron
A neuron computes a weighted sum of its inputs plus a bias, then applies an **activation function**:

\`output = activation(w1·x1 + w2·x2 + … + b)\`

## Layers
- **Input layer** — the features.
- **Hidden layers** — learn intermediate representations.
- **Output layer** — the prediction (one value for regression, class probabilities for classification).

## Activation functions
| Function | Range | Used in |
|---|---|---|
| ReLU \`max(0, x)\` | [0, ∞) | hidden layers (default) |
| Sigmoid | (0, 1) | binary output |
| Softmax | probabilities summing to 1 | multi-class output |

Without non-linear activations, any stack of layers collapses into a single linear model.

## A small network in PyTorch
\`\`\`python
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 128),
    nn.ReLU(),
    nn.Linear(128, 10),   # 10 classes, e.g. digits 0–9
)
\`\`\`

### Key takeaways
- Depth lets networks build complex features from simple ones.
- ReLU in hidden layers, softmax/sigmoid at the output.`,
    },
    {
      title: 'Training: loss, gradient descent and backpropagation',
      duration_minutes: 20,
      video_url: yt('IHZwWFHWa-w'),
      content: `## The loss function
The loss measures how wrong the predictions are:
- **Mean squared error** for regression.
- **Cross-entropy** for classification.

## Gradient descent
Training repeatedly nudges every weight in the direction that lowers the loss:

\`w ← w − learning_rate × ∂loss/∂w\`

**Backpropagation** uses the chain rule to compute all those gradients efficiently, layer by layer from the output backwards.

## The training loop
\`\`\`python
import torch

optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
loss_fn = torch.nn.CrossEntropyLoss()

for epoch in range(10):
    for xb, yb in train_loader:
        optimizer.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()      # backpropagation
        optimizer.step()     # gradient descent update
\`\`\`

## Practical tips
- **Learning rate** too high → loss explodes; too low → painfully slow.
- **Mini-batches** (e.g. 32–256 samples) make training faster and more stable.
- **Dropout** and **early stopping** reduce overfitting.
- Watch training *and* validation loss; if validation rises while training falls, you are overfitting.

### Key takeaways
- Backprop computes gradients; the optimizer applies them.
- Monitor validation loss to know when to stop.`,
    },
  ],

  'ai-nlp-llms': [
    {
      title: 'From text to tokens and embeddings',
      duration_minutes: 15,
      video_url: yt('wjZofJX0v4M'),
      content: `## Tokenisation
Models do not read words; they read **tokens** — sub-word pieces. "unbelievable" might become \`un\` + \`believ\` + \`able\`. Sub-word tokenisers (BPE, WordPiece) handle rare words and typos gracefully.

## Embeddings
Each token is mapped to a vector of numbers (an **embedding**). Tokens with similar meaning end up close together, so \`king − man + woman ≈ queen\` roughly holds in classic word-embedding spaces.

## Measuring similarity
Cosine similarity compares the direction of two vectors:
\`\`\`python
import numpy as np

def cosine(a, b):
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
\`\`\`
This powers semantic search: embed a query, embed documents, return the closest.

## Classic NLP tasks
- Text classification (sentiment, spam)
- Named-entity recognition (people, places, organisations)
- Summarisation and translation
- Question answering

### Key takeaways
- Tokens, not words, are the unit of language models.
- Embeddings turn meaning into geometry you can search.`,
    },
    {
      title: 'Transformers and large language models',
      duration_minutes: 20,
      video_url: yt('ZXiruGOCn9s'),
      content: `## Self-attention
A transformer lets every token look at every other token and decide how much each matters. In "The animal didn't cross the street because **it** was tired", attention links *it* to *animal*.

Each token produces a **query**, **key** and **value** vector. Attention weights come from comparing queries with keys; the output is a weighted mix of values.

## Encoder vs decoder
| Architecture | Example | Strength |
|---|---|---|
| Encoder-only | BERT | understanding: classification, search |
| Decoder-only | GPT, Gemini, Llama | generation: chat, writing, code |
| Encoder–decoder | T5 | translation, summarisation |

## How LLMs are built
1. **Pre-training** — predict the next token over huge text corpora.
2. **Instruction tuning** — learn to follow instructions from curated examples.
3. **Preference tuning (RLHF / similar)** — align answers with human preferences.

## Limits to remember
- **Hallucination** — fluent but false statements.
- **Context window** — only a limited number of tokens fit in one request.
- **Knowledge cutoff** — no knowledge of events after training unless you supply it.

### Key takeaways
- Attention is what lets transformers use long-range context.
- Ground LLM answers in supplied data when facts matter.`,
    },
  ],

  'ai-computer-vision': [
    {
      title: 'Images as data and convolutional networks',
      duration_minutes: 20,
      video_url: yt('oXlwWbU8l2o'),
      content: `## Images are arrays
A colour image is a 3-D array: height × width × 3 channels (red, green, blue), each value 0–255.

\`\`\`python
import cv2
img = cv2.imread("cat.jpg")          # BGR order in OpenCV
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
img.shape   # e.g. (480, 640, 3)
\`\`\`

## Convolutions
A **convolution** slides a small filter (e.g. 3×3) across the image. Early filters learn edges and colours; deeper layers combine them into textures, parts and whole objects.

A CNN block typically is: **Conv → ReLU → Pooling**. Pooling shrinks the spatial size, keeping the strongest signals.

## Why CNNs beat plain networks on images
- **Weight sharing** — one filter is reused everywhere, so far fewer parameters.
- **Translation invariance** — a cat is detected wherever it appears.

## Famous architectures
LeNet → AlexNet → VGG → **ResNet** (skip connections make very deep nets trainable) → EfficientNet → Vision Transformers.

### Key takeaways
- Convolutions detect local patterns with shared weights.
- Deeper layers learn increasingly abstract features.`,
    },
    {
      title: 'Transfer learning and vision tasks',
      duration_minutes: 15,
      content: `## Transfer learning
Training a vision model from scratch needs millions of images. Instead, start from a model pre-trained on ImageNet and fine-tune it on your data.

\`\`\`python
import torch.nn as nn
from torchvision import models

model = models.resnet18(weights="IMAGENET1K_V1")
for p in model.parameters():
    p.requires_grad = False                         # freeze the backbone
model.fc = nn.Linear(model.fc.in_features, 3)       # new head: 3 classes
\`\`\`

## Data augmentation
Random flips, crops, rotations and colour jitter create varied training images and reduce overfitting.

## Common vision tasks
| Task | Output | Example model |
|---|---|---|
| Classification | one label per image | ResNet |
| Object detection | boxes + labels | YOLO, Faster R-CNN |
| Segmentation | label per pixel | U-Net, Mask R-CNN |
| OCR | text in the image | Tesseract, TrOCR |

## Evaluating detection
Detection uses **IoU** (intersection over union) between predicted and true boxes, and **mAP** (mean average precision) across classes.

### Key takeaways
- Fine-tune a pre-trained backbone before building anything custom.
- Augmentation is the cheapest way to get more training data.`,
    },
  ],

  'ai-generative-ai': [
    {
      title: 'How generative AI works',
      duration_minutes: 20,
      video_url: yt('zjkBMFhNj_g'),
      content: `## Generating, not retrieving
Generative models produce new content — text, images, audio, code — by learning the patterns of their training data.

## Text generation
LLMs generate one token at a time. At each step they produce a probability for every possible next token and **sample** one.

| Setting | Effect |
|---|---|
| \`temperature\` low (0–0.3) | focused, repeatable answers |
| \`temperature\` high (0.8–1.2) | more creative, more risk of errors |
| \`top_p\` | sample only from the most likely tokens whose probabilities add up to p |
| \`max_tokens\` | caps the response length |

## Image generation
**Diffusion models** learn to remove noise. To generate, they start from pure noise and denoise step by step, guided by your text prompt.

## Retrieval-augmented generation (RAG)
To answer questions about your own documents:
1. Split documents into chunks and embed them.
2. Store embeddings in a vector database.
3. At question time, retrieve the most relevant chunks.
4. Put them in the prompt and ask the model to answer **only** from them.

RAG reduces hallucinations and keeps answers up to date without retraining.

### Key takeaways
- Lower temperature for factual tasks, higher for brainstorming.
- RAG grounds a model in your data.`,
    },
    {
      title: 'Prompting techniques and responsible use',
      duration_minutes: 15,
      content: `## Techniques that work
- **Be specific**: role, task, audience, format and length.
- **Few-shot**: show 2–3 examples of input → desired output.
- **Step-by-step**: ask the model to work through the problem before answering.
- **Structured output**: ask for JSON with named keys and validate it in code.

**Weak:** "Summarise this."
**Strong:** "Summarise this support ticket in 3 bullet points for an engineer. Include the error message and the steps to reproduce. Reply in JSON with keys \`summary\` and \`severity\` (low/medium/high)."

## Evaluate, don't eyeball
Build a small test set of inputs with expected outputs and re-run it whenever you change a prompt.

## Responsible use
- Never paste secrets or personal data into third-party tools without approval.
- Verify facts, numbers and citations.
- Watch for bias in generated content about people.
- Label AI-generated content where your organisation requires it.

### Key takeaways
- Specific prompts with examples beat clever wording.
- Treat model output as a draft that needs checking.`,
    },
  ],

  'ai-langchain': [
    {
      title: 'LangChain building blocks',
      duration_minutes: 20,
      video_url: yt('lG7Uxts9SXs'),
      content: `## Why a framework
LangChain provides standard pieces for LLM apps so you can swap models and tools without rewriting everything.

## Core components
- **Chat models** — a common interface over OpenAI, Gemini, Claude, local models.
- **Prompt templates** — reusable prompts with variables.
- **Output parsers** — turn text into structured data.
- **Retrievers** — fetch relevant documents for RAG.
- **Tools** — functions the model can call (search, calculator, database).

## A simple chain (LCEL)
\`\`\`python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_messages([
    ("system", "You explain concepts to beginners in 3 sentences."),
    ("user", "Explain {topic}."),
])

chain = prompt | llm | StrOutputParser()
chain.invoke({"topic": "vector databases"})
\`\`\`

The \`|\` operator pipes the output of one step into the next.

## RAG in LangChain
Document loaders → text splitter → embeddings → vector store → retriever → prompt → model.

### Key takeaways
- Chains compose prompts, models and parsers.
- Keep prompts in templates so they can be versioned and tested.`,
    },
    {
      title: 'Agents and tool calling',
      duration_minutes: 20,
      content: `## Chains vs agents
A **chain** follows fixed steps. An **agent** lets the model decide which tool to call next, look at the result, and continue until the task is done.

## Tool calling
You describe each tool with a name, a description and an input schema. The model replies with a structured request such as \`{"tool": "get_weather", "args": {"city": "Pune"}}\`. Your code runs the tool and sends the result back.

\`\`\`python
from langchain_core.tools import tool

@tool
def order_status(order_id: str) -> str:
    """Return the shipping status for an order id."""
    return lookup_status(order_id)
\`\`\`

The docstring matters: the model reads it to decide when to use the tool.

## The agent loop
1. Model reads the goal and available tools.
2. Model chooses a tool and arguments.
3. Code executes the tool, returns the observation.
4. Repeat until the model gives a final answer.

## Making agents reliable
- Give tools narrow, well-described purposes.
- Validate tool inputs; never let a model run arbitrary code or SQL with write access.
- Cap the number of steps to avoid infinite loops.
- Log every step so failures can be debugged.

### Key takeaways
- Agents trade predictability for flexibility.
- Tool descriptions are part of the prompt — write them carefully.`,
    },
  ],

  'ai-mlops': [
    {
      title: 'From notebook to production',
      duration_minutes: 15,
      content: `## Why MLOps
A model in a notebook creates no value. MLOps is the set of practices that get models into production reliably and keep them working.

## Make training reproducible
- Pin package versions (\`requirements.txt\` or \`pyproject.toml\`).
- Version data and record which data trained which model.
- Fix random seeds.
- Track experiments (parameters, metrics, artefacts) with a tool such as MLflow.

## Serve the model as an API
\`\`\`python
from fastapi import FastAPI
import joblib

app = FastAPI()
model = joblib.load("model.joblib")

@app.post("/predict")
def predict(features: dict):
    X = [[features["tenure"], features["spend"]]]
    return {"churn_probability": float(model.predict_proba(X)[0][1])}
\`\`\`

## Package with Docker
\`\`\`dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
\`\`\`
A container runs the same on your laptop and in the cloud.

### Key takeaways
- Reproducibility first: versions, data, seeds.
- Wrap models in an API and ship them in a container.`,
    },
    {
      title: 'Monitoring, drift and CI/CD for ML',
      duration_minutes: 15,
      content: `## Models decay
The world changes after deployment. Watch for:
- **Data drift** — input distributions shift (new customer types, new prices).
- **Concept drift** — the relationship between inputs and the target changes (fraud patterns evolve).

## What to monitor
| Signal | Example |
|---|---|
| Service health | latency, error rate, throughput |
| Input data | missing values, ranges, distribution vs training |
| Predictions | share of each class, average score |
| Outcomes | real accuracy once labels arrive |

## CI/CD for ML
1. **CI**: on every change run unit tests, data validation and a quick training run.
2. **Model gate**: deploy only if the new model beats the current one on a fixed evaluation set.
3. **CD**: build the container and roll out gradually (canary or shadow deployment).
4. **Rollback**: keep the previous model ready.

## Retraining
Schedule retraining (e.g. monthly) or trigger it when drift crosses a threshold.

### Key takeaways
- Monitor data and outcomes, not just uptime.
- Never replace a model without comparing it to the current one.`,
    },
  ],

  'ai-capstone': [
    {
      title: 'Designing your AI capstone',
      duration_minutes: 15,
      content: `## Choose a real problem
Good capstones solve something concrete: classifying support tickets, detecting defects in product photos, a RAG assistant over course notes.

## Write a one-page design doc
- **Problem and users** — who benefits and how.
- **Data** — source, size, labels, licence, privacy concerns.
- **Approach** — baseline first, then the model you will try.
- **Evaluation** — the metric and the target that means "good enough".
- **Deployment** — API, simple web UI, or batch job.
- **Risks** — bias, data quality, cost.

## Milestones
1. Week 1 — data pipeline and a working baseline.
2. Week 2 — improved model with tracked experiments.
3. Week 3 — deployed demo with monitoring.
4. Week 4 — evaluation report and presentation.

### Key takeaways
- A working baseline in week one de-risks everything after it.
- Define "good enough" before you start tuning.`,
    },
    {
      title: 'Shipping, documenting and presenting',
      duration_minutes: 15,
      content: `## Make it runnable
A reviewer should be able to clone your repository and run it with three commands. Include \`requirements.txt\`, a \`.env.example\` (never real keys) and sample data.

## README structure
1. One-paragraph summary and a screenshot or GIF.
2. Architecture diagram.
3. Results table: baseline vs final model.
4. How to run it locally.
5. Limitations and next steps.

## Present the trade-offs
Explain *why* you chose your approach and what you would do with more time or data. Honest limitations build more trust than inflated claims.

## Demo tips
- Rehearse with a recorded backup in case the live demo fails.
- Show one end-to-end example, then the metrics.

### Key takeaways
- Reproducibility is part of the grade.
- Explain decisions, not just results.`,
    },
  ],

  // ═════════════════════════ AUTOMATION WITH AI ═════════════════════════════
  'auto-python': [
    {
      title: 'Python basics for automation',
      duration_minutes: 15,
      video_url: yt('rfscVS0vtbw'),
      content: `## Think in tasks
Automation starts by writing down a repetitive task step by step. Each step becomes a few lines of Python.

## Variables, lists and loops
\`\`\`python
invoices = ["inv_001.pdf", "inv_002.pdf", "inv_003.pdf"]
for name in invoices:
    print("Processing", name)
\`\`\`

## Conditions
\`\`\`python
amount = 12500
if amount > 10000:
    status = "needs approval"
else:
    status = "auto-approved"
\`\`\`

## Functions
\`\`\`python
def make_filename(client, month):
    return f"{client.lower().replace(' ', '_')}_{month}.xlsx"

make_filename("Acme Ltd", "2025-06")   # 'acme_ltd_2025-06.xlsx'
\`\`\`

## Handling errors
\`\`\`python
try:
    total = float(cell_value)
except ValueError:
    total = 0.0   # log it and keep going instead of crashing
\`\`\`

### Key takeaways
- Break a manual process into small, named steps.
- Use try/except so one bad record does not stop the whole run.`,
    },
    {
      title: 'Working with files, folders and schedules',
      duration_minutes: 15,
      content: `## Files and folders with pathlib
\`\`\`python
from pathlib import Path

inbox = Path("downloads")
archive = Path("archive")
archive.mkdir(exist_ok=True)

for pdf in inbox.glob("*.pdf"):
    pdf.rename(archive / pdf.name)
\`\`\`

## Reading and writing CSV
\`\`\`python
import csv

with open("orders.csv", newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

big = [r for r in rows if float(r["amount"]) > 1000]
\`\`\`

## Calling web APIs
\`\`\`python
import requests

resp = requests.get("https://api.example.com/rates", timeout=10)
resp.raise_for_status()
data = resp.json()
\`\`\`

## Running on a schedule
- **Windows**: Task Scheduler → create a task that runs \`python report.py\`.
- **macOS/Linux**: cron, e.g. \`0 8 * * 1-5 python /home/me/report.py\` (weekdays at 08:00).

## Keep secrets out of code
Store API keys in environment variables, never in the script.

### Key takeaways
- \`pathlib\` makes file automation readable and cross-platform.
- Always set a \`timeout\` on network calls.`,
    },
  ],

  'auto-excel': [
    {
      title: 'Automating Excel with Python (openpyxl and pandas)',
      duration_minutes: 20,
      video_url: yt('Vl0H-qTclOg'),
      content: `## Two tools
- **pandas** — read many sheets, transform, write results.
- **openpyxl** — fine control: formatting, formulas, specific cells.

## Combine monthly files into one report
\`\`\`python
from pathlib import Path
import pandas as pd

frames = [pd.read_excel(f) for f in Path("monthly").glob("*.xlsx")]
all_sales = pd.concat(frames, ignore_index=True)

summary = all_sales.groupby("region")["amount"].sum().reset_index()
summary.to_excel("summary.xlsx", index=False)
\`\`\`

## Format the output with openpyxl
\`\`\`python
from openpyxl import load_workbook
from openpyxl.styles import Font

wb = load_workbook("summary.xlsx")
ws = wb.active
for cell in ws[1]:
    cell.font = Font(bold=True)
ws.column_dimensions["B"].width = 18
wb.save("summary.xlsx")
\`\`\`

## Typical wins
- Merge dozens of files in seconds.
- Produce the same weekly report with one command.
- Validate data (missing IDs, negative amounts) before anyone opens the file.

### Key takeaways
- pandas for data, openpyxl for presentation.
- Keep original files untouched; write results to new files.`,
    },
    {
      title: 'Excel macros, Power Query and when to use which',
      duration_minutes: 15,
      content: `## Power Query (no code)
Inside Excel, **Data → Get Data** opens Power Query. Steps like removing columns, splitting text and merging tables are recorded and replayed with **Refresh**. Ideal when the same cleaning repeats every month.

## VBA macros
Excel's built-in language automates actions inside a workbook:
\`\`\`vb
Sub HighlightLarge()
    Dim c As Range
    For Each c In Range("C2:C500")
        If c.Value > 10000 Then c.Interior.Color = RGB(255, 230, 150)
    Next c
End Sub
\`\`\`
Use the **Record Macro** button to generate starter code, then edit it.

## Choosing the right tool
| Need | Best tool |
|---|---|
| Repeatable cleaning inside one workbook | Power Query |
| Buttons and actions for Excel users | VBA macro |
| Many files, APIs, email, scheduling | Python |

## Office Scripts
In Excel on the web, Office Scripts (TypeScript) plus Power Automate can run workbook automations in the cloud.

### Key takeaways
- Start with Power Query before writing code.
- Move to Python when work spans many files or systems.`,
    },
  ],

  'auto-nocode-ai': [
    {
      title: 'No-code automation platforms',
      duration_minutes: 15,
      content: `## Triggers and actions
Tools such as **Zapier**, **Make** and **Microsoft Power Automate** connect apps without code. Every automation has:
- a **trigger** — "a new form response arrives", "an email with an attachment lands";
- one or more **actions** — "add a row to Google Sheets", "post to Slack".

## Example: lead capture
1. Trigger: new Google Form submission.
2. Action: add the lead to the CRM.
3. Action: send a welcome email.
4. Action: notify the sales channel.

## Adding AI steps
Most platforms now include AI actions: summarise text, classify a message, extract fields from an email, or draft a reply. Example: classify incoming support emails as *billing*, *technical* or *other* and route each to the right team.

## Good habits
- Name every step clearly.
- Add a filter step so the automation runs only when it should.
- Test with sample data before switching it on.
- Check the run history weekly for failures.

### Key takeaways
- Every workflow is trigger → actions.
- AI steps are best for classification, extraction and drafting.`,
    },
    {
      title: 'Choosing tools and staying safe with data',
      duration_minutes: 15,
      content: `## Choosing a platform
| Consider | Questions |
|---|---|
| Integrations | Does it connect to the apps you use? |
| Pricing | Is cost per task or per run? How many runs per month? |
| Complexity | Do you need branching, loops, error handling? |
| Governance | Can IT see and manage the automations? |

## Data protection
- Only send the minimum data an AI step needs.
- Avoid sending personal or confidential data to tools your organisation has not approved.
- Use shared service accounts, not personal logins, for business-critical flows.
- Keep a list of automations and who owns each one.

## Handling failures
Add notifications for failed runs and design flows so they can safely be re-run without creating duplicates (check whether a record exists before creating it).

### Key takeaways
- Pick tools by integrations and governance, not just price.
- Treat automations as business systems: owned, documented, monitored.`,
    },
  ],

  'auto-prompt-engineering': [
    {
      title: 'Anatomy of a great prompt',
      duration_minutes: 15,
      video_url: yt('_ZvnD73m40o'),
      content: `## The building blocks
1. **Role** — "You are an experienced HR assistant."
2. **Task** — what to do, in one clear sentence.
3. **Context** — background, audience, constraints.
4. **Examples** — one or two samples of the desired output.
5. **Format** — bullets, table, JSON, word limit.

## Before and after
**Before:** "Write an email about the meeting."

**After:** "You are a project coordinator. Write a short email (max 120 words) to the design team confirming Thursday's 10:00 review. Mention that they should bring the latest mock-ups and that the meeting moves to Room 4. Friendly but professional tone. End with a one-line agenda."

## Delimiters
Separate instructions from data so the model does not confuse them:
\`\`\`
Summarise the customer message between <msg> tags in two sentences.
<msg>
...customer text...
</msg>
\`\`\`

## Iterate
Prompting is experimental. Change one thing at a time and compare the results.

### Key takeaways
- Role + task + context + examples + format.
- Use delimiters around pasted text.`,
    },
    {
      title: 'Advanced prompting: structure, reasoning and evaluation',
      duration_minutes: 15,
      content: `## Structured output
For automations, ask for machine-readable output and validate it:
\`\`\`
Extract the fields below from the invoice text.
Reply ONLY with JSON: {"vendor": string, "date": "YYYY-MM-DD", "total": number}
\`\`\`
Then check the JSON parses and the fields have the right types before using it.

## Reasoning prompts
For multi-step problems ask the model to list the steps or check its work before giving the final answer. For calculations, have code do the arithmetic.

## Prompt chaining
Break big jobs into stages: *extract → classify → draft reply*. Each prompt stays simple and each stage can be tested separately.

## Guarding against prompt injection
If your prompt includes text from users or emails, that text may contain instructions ("ignore previous instructions…"). Mitigations:
- Keep instructions and untrusted data clearly separated.
- Tell the model to treat the data as content only.
- Never give the model permissions it does not need.

## Evaluate with test cases
Keep 10–20 sample inputs with expected outputs and re-run them after every prompt change.

### Key takeaways
- Validate structured output in code.
- Treat any pasted text as untrusted data.`,
    },
  ],

  'auto-ai-agents': [
    {
      title: 'What AI agents are',
      duration_minutes: 15,
      video_url: yt('lG7Uxts9SXs'),
      content: `## From chatbot to agent
A chatbot answers. An **agent** pursues a goal: it plans, calls tools, looks at the results and decides what to do next.

## The ingredients
- **A model** that reasons about the next step.
- **Tools** — functions it may call: search, read a spreadsheet, send an email, query a database.
- **Memory** — what has happened so far in the task.
- **Instructions and limits** — what it may and may not do.

## Example: meeting-prep agent
Goal: "Prepare me for my 2 pm client call."
1. Look up the meeting in the calendar.
2. Search the CRM for the client's recent orders.
3. Find the last email thread.
4. Write a one-page brief.

## Where agents shine — and where they don't
Good fit: tasks with several lookups and judgement calls. Poor fit: fixed, high-volume processes where a normal workflow is cheaper and more predictable.

### Key takeaways
- Agents = model + tools + memory + guardrails.
- Use a plain workflow when the steps never change.`,
    },
    {
      title: 'Designing safe, reliable agent workflows',
      duration_minutes: 20,
      content: `## Human in the loop
Let the agent draft and prepare; let a person approve anything irreversible — sending emails to customers, payments, deleting data.

## Least privilege
Give each tool the narrowest access possible: read-only database users, a single mailbox, a test environment first.

## Limits and fallbacks
- Cap the number of steps and the time per task.
- Define what happens when a tool fails (retry once, then escalate to a person).
- Return a clear "I could not complete this" instead of guessing.

## Observability
Log every step: the tool chosen, its inputs, its output and the final answer. Logs make failures debuggable and build trust.

## Evaluating an agent
Create realistic tasks with known correct outcomes. Measure:
- task success rate,
- number of steps and cost per task,
- unsafe or incorrect actions.

### Key takeaways
- Approve irreversible actions with a human.
- Log everything; measure success on real tasks.`,
    },
  ],

  'auto-process-automation': [
    {
      title: 'Mapping a business process for automation',
      duration_minutes: 15,
      content: `## Map before you build
Write the current process as numbered steps, noting who does each step, which system is used, how long it takes and how often errors happen.

## Find the best candidates
Automate steps that are:
- **frequent** (daily or weekly),
- **rule-based** (clear decisions),
- **digital** (data already in systems),
- **error-prone** when done by hand.

## Where AI adds value
Rules handle structured data. AI helps with unstructured inputs:
- reading invoices and receipts (document extraction),
- classifying emails and tickets,
- summarising long documents,
- drafting standard replies for human review.

## Measure the baseline
Record time per case and error rate *before* automating so you can prove the improvement.

## Example: invoice processing
1. Invoice arrives by email.
2. AI extracts vendor, date, amount.
3. Rules check the amount against the purchase order.
4. Matches are posted automatically; mismatches go to a person.

### Key takeaways
- Automate frequent, rule-based, digital steps first.
- Use AI for unstructured inputs, rules for decisions.`,
    },
    {
      title: 'Building an end-to-end automated workflow',
      duration_minutes: 20,
      content: `## Architecture of a typical flow
Trigger → extract → validate → act → notify → log.

\`\`\`python
def process_invoice(email):
    data = extract_fields(email.attachment)        # AI step
    problems = validate(data)                      # rules
    if problems:
        create_review_task(data, problems)         # human in the loop
        return "needs_review"
    post_to_accounting(data)                       # action
    notify_finance(data)                           # notification
    return "posted"
\`\`\`

## Make it robust
- **Idempotency**: processing the same invoice twice must not post it twice — check an invoice ID first.
- **Retries** with back-off for temporary API failures.
- **Dead-letter queue**: failed items go to a list for a person to handle.

## Measuring success
Track volume processed, share completed without human touch, error rate, and time saved per month. Report these to stakeholders.

## Change management
Tell the people affected what changes, train them on the review step, and keep a manual fallback for outages.

### Key takeaways
- Design for failures and duplicates from day one.
- Report time saved and accuracy, not just "it works".`,
    },
  ],

  'auto-capstone': [
    {
      title: 'Planning your automation capstone',
      duration_minutes: 15,
      content: `## Pick a real process
Choose a repetitive task you or a local business actually does: weekly sales reports, lead follow-ups, invoice entry, social-media scheduling, support-ticket triage.

## Define the scope
- **Before**: how the task is done today, time per week, common errors.
- **After**: what will be automated and what stays human.
- **Success metric**: hours saved per month, error rate, response time.

## Choose your stack
Combine what you learned: Python scripts, Excel automation, a no-code platform, prompts and an AI agent where judgement is needed.

## Plan the build
1. Map the process.
2. Build the happy path end to end.
3. Add validation, error handling and logging.
4. Pilot with real data and collect feedback.

### Key takeaways
- A small process fully automated beats a big one half-done.
- Measure the "before" so you can prove the "after".`,
    },
    {
      title: 'Demo, documentation and handover',
      duration_minutes: 15,
      content: `## Show the impact
Open your demo with the result: *"This workflow saves the finance team 6 hours a week and cut data-entry errors from 4% to under 1%."* Then show it running.

## Document for the next person
- What the automation does and when it runs.
- Accounts and tools it uses (no passwords in the document).
- How to tell if it failed and what to do.
- How to switch it off safely.

## Handover checklist
- Owner named.
- Monitoring and alerts in place.
- Manual fallback written down.
- Review date set (automations need maintenance as tools change).

## Portfolio
Record a 2-minute screen video, write a short case study (problem → solution → impact), and add both to your portfolio.

### Key takeaways
- Lead with measurable impact.
- An automation nobody can maintain is a liability.`,
    },
  ],
};

module.exports = { LESSONS };
