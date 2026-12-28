from tools.hooked.etch import Tool as EtchTool


class Tool(EtchTool):
    label = "Etch without the model"
    capture = "hooks record every event, rules keep what matters, search by words only"
    has_meaning_model = False
