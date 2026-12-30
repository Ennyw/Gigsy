from opshin.prelude import *


# Whoever says its number back can open it.
def validator(context: ScriptContext) -> None:
    hidden: int = own_datum_unsafe(context)
    number: int = context.redeemer
    assert number == hidden, "Wrong number"
