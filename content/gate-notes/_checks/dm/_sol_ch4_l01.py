"""The solutions of the PYQs of dm/04-posets-lattices/01-posets-hasse: those of the bank, opened with the concept that is tested,
and with the pitfalls that were missing. Every key is re-derived in l4_01_posets.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1991-a-1-xiv": revise("cse-1991-a-1-xiv", "layers of a partial order (Mirsky's theorem)"),
    "cse-1993-ii-a-8-5": revise("cse-1993-ii-a-8-5", "a strict order has no loops, so it is no partial order"),
    "cse-1996-a-2": revise("cse-1996-a-2", "the lines of a Hasse diagram are the covers"),
    "cse-1997-a-41": revise("cse-1997-a-41", "counting the total orders that contain a partial order"),
    "cse-1997-b-58-b": revise("cse-1997-b-58-b", "from a reflexive and transitive relation to a partial order on classes"),
    "cse-1998-b-63-c": revise("cse-1998-b-63-c", "the Hasse diagram of partitions under ‘refines’", pitfalls=[
        "Joining Π₁ and Π₄ by a line. The block {a, b, c} of Π₁ lies in no block of Π₄, and {c, d} lies in no block of Π₁.",
        "Putting the one-block partition at the bottom. The finer partition is the smaller one, so Π₂ stands lowest."]),
    "cse-2003-cs-31": revise("cse-2003-cs-31", "a truth that climbs along the order", pitfalls=[
        "Letting falsehood climb as well. From P(b) = False nothing follows for elements above b.",
        "Overlooking that c is above both a and b, so option D speaks about c in every such poset."]),
    "it-2005-cs-32": revise("it-2005-cs-32", "the longest chain in a power set", pitfalls=[
        "Answering n: the empty set can be a member of the chain as well.",
        "Thinking of the largest antichain. Here any two sets must be comparable, not incomparable."]),
    "cse-2006-cs-4": revise("cse-2006-cs-4", "test the loop first: strict signs are not reflexive"),
    "cse-2007-cs-26": revise("cse-2007-cs-26", "the Hasse diagram of partitions under ‘refines’", pitfalls=[
        "Turning the diagram upside down. ‘Refines’ puts the finest partition, π₄, at the bottom.",
        "Placing π₂ and π₃ on one line. Neither of them refines the other."]),
    "it-2007-cs-23": revise("it-2007-cs-23", "an order that compares digit by digit"),
    "cse-2024-2-cs-24": revise("cse-2024-2-cs-24", "counting linear extensions by the minimal element that comes first"),
}
