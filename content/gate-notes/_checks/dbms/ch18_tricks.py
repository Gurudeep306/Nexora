"""Chapter 18: its lessons came from chapters 13 and 14, and so did their proofs. Both files are run, and every trick and example of the chapter must be among them."""
import ch13_tricks  # noqa: F401
import ch14_tricks  # noqa: F401
from _tricks import finish

if __name__ == "__main__":
    finish("18-crashes-many-users", "13-concurrency-control", "14-recovery")
