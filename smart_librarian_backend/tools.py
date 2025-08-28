# This dictionary acts as the source for full summaries by title.
# You can expand this with more than 10 books easily.
BOOKS = {
    "1984": (
        "A dystopian story about a totalitarian society controlled by surveillance, "
        "propaganda, and thought police. Winston Smith secretly rebels against the regime "
        "in search of truth and freedom. A powerful tale about control, identity, and truth."
    ),
    "The Hobbit": (
        "Bilbo Baggins, a peaceful hobbit, joins a group of dwarves to reclaim their homeland "
        "from the dragon Smaug. On this journey, he finds courage, friendship, and adventure."
    ),
    "Harry Potter": (
        "A young wizard named Harry Potter discovers his magical heritage and battles dark forces "
        "while attending Hogwarts School. Themes: friendship, courage, good vs evil."
    ),
    "Pride and Prejudice": (
        "Elizabeth Bennet navigates love and social expectations in 19th century England. "
        "A classic story about marriage, class, and self-realization."
    ),
    "The Art of War": (
        "Ancient Chinese military treatise offering insights into strategy, leadership, "
        "and tactics. Applicable beyond the battlefield — in business, politics, and life."
    ),
    "The Little Prince": (
        "A poetic tale of a young prince who explores different planets and reflects on love, "
        "loneliness, and human nature. Philosophical and emotional."
    ),
    "The Alchemist": (
        "Santiago, a young shepherd, follows his dream to find treasure in Egypt. "
        "Along the way, he discovers personal legend, purpose, and destiny."
    ),
    "To Kill a Mockingbird": (
        "Scout Finch grows up in the racially charged American South. Her father, Atticus, defends a Black man "
        "accused of a crime. A story of morality, courage, and social justice."
    ),
    "Dune": (
        "In a desert planet full of political intrigue and mysticism, Paul Atreides rises to fulfill his destiny. "
        "A science fiction epic exploring power, prophecy, and ecology."
    ),
    "The Catcher in the Rye": (
        "Holden Caulfield narrates his disillusioned teenage journey through New York. "
        "A coming-of-age story about identity, rebellion, and alienation."
    )
}

def get_summary_by_title(title: str) -> str:
    return BOOKS.get(title, "Sorry, I don't have a summary for that book yet.")
