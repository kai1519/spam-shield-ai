"""
preprocessing.py
----------------
Text cleaning and preprocessing pipeline for spam detection.
Handles lowercasing, punctuation/number removal, and stopword filtering.
"""

import re
import string
import nltk
from nltk.corpus import stopwords

# Download required NLTK data (safe to run multiple times)
nltk.download("stopwords", quiet=True)
nltk.download("punkt", quiet=True)

STOP_WORDS = set(stopwords.words("english"))


def clean_text(text: str) -> str:
    """
    Full preprocessing pipeline for a single email text.

    Steps:
        1. Lowercase
        2. Remove URLs
        3. Remove punctuation
        4. Remove numbers
        5. Remove extra whitespace
        6. Remove stopwords

    Args:
        text (str): Raw email text.

    Returns:
        str: Cleaned text ready for TF-IDF vectorization.
    """
    if not isinstance(text, str):
        return ""

    # 1. Lowercase
    text = text.lower()

    # 2. Remove URLs
    text = re.sub(r"http\S+|www\S+", "", text)

    # 3. Remove punctuation
    text = text.translate(str.maketrans("", "", string.punctuation))

    # 4. Remove numbers
    text = re.sub(r"\d+", "", text)

    # 5. Tokenize and remove stopwords
    tokens = text.split()
    tokens = [word for word in tokens if word not in STOP_WORDS and len(word) > 1]

    # 6. Rejoin
    return " ".join(tokens)


def preprocess_series(series):
    """
    Apply clean_text to a pandas Series.

    Args:
        series (pd.Series): Series of raw email strings.

    Returns:
        pd.Series: Cleaned text series.
    """
    return series.apply(clean_text)
