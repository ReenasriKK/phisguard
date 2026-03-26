"""
PhishGuard AI — Dataset Generator
Run: python scripts/generate_dataset.py
Generates synthetic phishing/safe/suspicious URL dataset
"""
import pandas as pd
import numpy as np
import random
import os

random.seed(42)
np.random.seed(42)

SAFE_DOMAINS = [
    "google.com","youtube.com","facebook.com","amazon.com","microsoft.com",
    "apple.com","twitter.com","instagram.com","linkedin.com","github.com",
    "wikipedia.org","reddit.com","netflix.com","spotify.com","paypal.com",
    "stackoverflow.com","cloudflare.com","adobe.com","dropbox.com","yahoo.com",
    "bing.com","twitch.tv","pinterest.com","wordpress.com","medium.com",
    "shopify.com","zoom.us","slack.com","notion.so","figma.com",
    "aws.amazon.com","docs.google.com","maps.google.com","news.ycombinator.com",
]
PHISHING_PATTERNS = [
    "paypa1-verify.{tld}/login/secure",
    "amazon-gift-claim.{tld}/free",
    "secure-banking-update.{tld}/verify",
    "login-{brand}-account.{tld}/confirm",
    "account-suspended-{brand}.{tld}/restore",
    "{brand}-security-alert.{tld}/update",
    "free-prize-winner.{tld}/claim/{rand}",
    "urgent-verify-{brand}.{tld}/now",
    "{brand}-account-verify.{tld}/secure/login",
    "update-{brand}-payment.{tld}/billing",
    "{brand}0nline.{tld}/verify",
    "signin-{brand}-helpdesk.{tld}/password/reset",
    "{brand}-limited-offer.{tld}/bonus/{rand}",
    "customer-{brand}-support.{tld}/suspended",
]
SUSPICIOUS_PATTERNS = [
    "{brand}-support.{tld}/help",
    "secure-{brand}.{tld}/account",
    "{brand}-login-page.{tld}",
    "verify-{brand}-email.{tld}",
    "update-{brand}-billing.{tld}",
    "{brand}-helpdesk.{tld}/ticket",
    "my{brand}account.{tld}",
]
BRANDS = ["paypal","amazon","google","microsoft","apple","netflix",
          "bank","ebay","chase","wellsfargo","citibank","hsbc"]
PHISH_TLDS  = ["ru","xyz","tk","ml","ga","cf","gq","top","click","link","online","site","info"]
SUSP_TLDS   = ["com","net","org","co","io"]
SAFE_PATHS  = ["", "/about", "/products", "/search?q=help", "/blog/2024",
               "/help/faq", "/docs", "/news", "/contact", "/services"]

def make_url(pattern, brand=None, tld=None):
    b    = brand or random.choice(BRANDS)
    t    = tld   or random.choice(PHISH_TLDS)
    rand = ''.join(random.choices('abcdef0123456789', k=8))
    return "http://" + pattern.format(brand=b, tld=t, rand=rand)

rows = []

# SAFE (label=0)
for _ in range(2000):
    domain = random.choice(SAFE_DOMAINS)
    url    = f"https://{domain}{random.choice(SAFE_PATHS)}"
    rows.append({"url": url, "label": 0, "label_name": "safe"})

# PHISHING (label=2)
for _ in range(2000):
    url = make_url(random.choice(PHISHING_PATTERNS))
    rows.append({"url": url, "label": 2, "label_name": "phishing"})

# SUSPICIOUS (label=1)
for _ in range(1000):
    url = make_url(random.choice(SUSPICIOUS_PATTERNS),
                   tld=random.choice(SUSP_TLDS))
    rows.append({"url": url, "label": 1, "label_name": "suspicious"})

df = pd.DataFrame(rows).sample(frac=1, random_state=42).reset_index(drop=True)

out = os.path.join(os.path.dirname(__file__), '..', 'data', 'phishing_dataset.csv')
os.makedirs(os.path.dirname(out), exist_ok=True)
df.to_csv(out, index=False)

print(f"✅ Dataset generated: {len(df)} URLs → {out}")
print(df['label_name'].value_counts().to_string())
