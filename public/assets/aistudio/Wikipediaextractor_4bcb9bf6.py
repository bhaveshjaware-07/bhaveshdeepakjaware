import requests
from bs4 import BeautifulSoup

# Define headers for the HTTP request
headers = {
    "User-Agent": "MyPythonScript/1.0 (contact@example.com)"
}

WIKI_PREFIX = "https://en.wikipedia.org/wiki/"


def fetch_html(url):
    """
    Fetch the HTML content of the given Wikipedia URL.
    Args:
        url (str): The Wikipedia article URL.
    Returns:
        str: The HTML content of the page, or None if the request failed.
    """
    try:
        response = requests.get(url, headers=headers, timeout=10)

        if response.status_code == 200:
            return response.text

        if response.status_code == 404:
            print("\nError: Article not found (404). Please check the URL.")
        else:
            print(f"\nError: Failed to fetch the page (status code {response.status_code}).")
        return None

    except requests.exceptions.Timeout:
        print("\nError: The request timed out. Please try again later.")
    except requests.exceptions.ConnectionError:
        print("\nError: Network connection problem. Please check your internet connection.")
    except requests.exceptions.RequestException as e:
        print(f"\nError: An unexpected network error occurred: {e}")

    return None


def extract_title_and_topics(html):
    """
    Extract the title and topics from the Wikipedia page.
    Args:
        html (str): The HTML content of the page.
    Returns:
        tuple: The title of the page and a list of topics.
    """
    soup = BeautifulSoup(html, "html.parser")

    # ---- Title ----
    title_tag = soup.find("h1", id="firstHeading")
    if title_tag:
        title = title_tag.get_text(strip=True)
    elif soup.title:
        title = soup.title.get_text(strip=True).replace(" - Wikipedia", "")
    else:
        title = "Title not found"

    # ---- Topics (main sections from the "Contents" box) ----
    topics = []

    # Current Wikipedia layout (Vector 2022): top-level items in the sidebar contents
    for li in soup.select("li.vector-toc-level-1"):
        if li.get("id") == "toc-mw-content-text":  # the "(Top)" entry
            continue
        link = li.find("a", class_="vector-toc-link")
        if not link:
            continue
        text_div = link.select_one(".vector-toc-text")
        if not text_div:
            continue
        for numb in text_div.select(".vector-toc-numb"):
            numb.extract()
        text = text_div.get_text(strip=True)
        if text and text != "(Top)":
            topics.append(text)

    # Older layout fallback: <div id="toc"> with top-level entries
    if not topics:
        for item in soup.select("#toc li.toclevel-1 > a .toctext"):
            text = item.get_text(strip=True)
            if text:
                topics.append(text)

    # Last fallback: use the article's <h2> section headings
    if not topics:
        for h2 in soup.select("div.mw-parser-output h2"):
            text = h2.get_text(strip=True).replace("[edit]", "")
            if text and text.lower() != "contents":
                topics.append(text)

    return title, topics


def main():
    """
    Main program to fetch and display Wikipedia article information.
    """
    print("Welcome to the Wikipedia Article Information Extractor!")

    while True:
        # Prompt the user for a Wikipedia article URL
        try:
            url = input("\nEnter a Wikipedia article URL (or type 'exit' to quit): ").strip()
        except EOFError:
            print("\nNo input available. Goodbye!")
            break

        # Check if the user wants to exit the program
        if url.lower() == "exit":
            print("Goodbye!")
            break

        # Validate the URL format
        if not url.startswith(WIKI_PREFIX) or len(url) == len(WIKI_PREFIX):
            print(f"\nInvalid URL! Please enter a URL starting with '{WIKI_PREFIX}'.")
            continue

        # Fetch the HTML content
        html = fetch_html(url)
        # Check if HTML content was successfully fetched
        if not html:
            continue

        # Extract and display the title and topics
        title, topics = extract_title_and_topics(html)
        print(f"\nArticle Title: {title}")

        print("\nList of Topics:")
        if topics:
            for i, topic in enumerate(topics, start=1):
                print(f"{i}. {topic}")
        else:
            print("No 'Contents' section found for this article.")

        # Ask if the user wants to process another URL
        try:
            choice = input("\nDo you want to process another URL? (yes/no): ").strip().lower()
        except EOFError:
            choice = "no"
        if choice != "yes":
            print("Goodbye!")
            break


if __name__ == "__main__":
    main()