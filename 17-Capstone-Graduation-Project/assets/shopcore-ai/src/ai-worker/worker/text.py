"""Arabic text helpers. They must agree with normalize_text() in db/migrations/002_ai.sql."""
import re

_MARKS = re.compile("[\u064b-\u0652\u0640]")  # short vowels and the stretching line
_LETTERS = str.maketrans("أإآىة", "ااايه")
_WORD = re.compile(r"[0-9a-z]+|[\u0621-\u064a]+")

STOP_WORDS = frozenset(
    "من في على عن الى مع هل ما ماذا كم متى اين كيف لماذا هو هي هذا هذه ذلك تلك التي الذي او ثم اذا ان لا لم لن قد كان كانت "
    "يكون انا انت نحن هم كل بعد عند لو يا اي ممكن يمكن يمكنني استطيع اقدر اريد ابغى احتاج يوجد توجد عليه عليها لي عندي عندكم لديكم "
    "حتى بين خلال يوم ايام سمحت فضلك رجاء شكرا "
    "the a an is are do does i you my your of to in on for how what when".split()
)

# People ask with one word, the policy is written with another. A short, visible list is easy to review.
_SAME = {
    "رجع": "ارجاع", "رجوع": "ارجاع", "ترجيع": "ارجاع", "استرجع": "ارجاع", "استرجاع": "ارجاع", "return": "ارجاع",
    "بدل": "استبدال", "تبديل": "استبدال", "ابدل": "استبدال", "exchange": "استبدال",
    "فلوس": "مبلغ", "نقود": "مبلغ", "مال": "مبلغ", "اموال": "مبلغ", "refund": "استرداد", "استرد": "استرداد",
    "شحن": "توصيل", "يوصل": "توصيل", "وصول": "توصيل", "وصل": "توصيل", "يصل": "توصيل", "shipping": "توصيل", "delivery": "توصيل",
    "مكسور": "تالف", "خربان": "تالف", "تالفا": "تالف", "معطوب": "تالف", "damaged": "تالف",
    "كفاله": "ضمان", "warranty": "ضمان", "تصليح": "صيانه", "اصلاح": "صيانه", "تصلح": "صيانه",
    "كاش": "دفع", "ادفع": "دفع", "سداد": "دفع", "payment": "دفع", "اقساط": "تقسيط", "قسط": "تقسيط", "دفعات": "تقسيط", "تقسيم": "تقسيط",
    "سعر": "تكلفه", "رسوم": "تكلفه", "ثمن": "تكلفه", "بكم": "تكلفه", "cost": "تكلفه",
    "دوام": "عمل", "ساعات": "عمل", "اوقات": "عمل", "تفتحون": "عمل", "مواعيد": "عمل",
    "مسح": "حذف", "ازاله": "حذف", "معلومات": "بيانات", "شخصيه": "خصوصيه",
    "بنط": "نقاط", "نقطه": "نقاط", "points": "نقاط", "خارج": "دولي", "مهله": "مده", "صلاحيه": "انتهاء", "عيوب": "عيب", "سنه": "سنتان", "فتره": "مده", "وقت": "مده",
    "الغي": "الغاء", "كنسل": "الغاء", "تردون": "رد", "يرد": "رد", "cancel": "الغاء", "باسورد": "مرور", "password": "مرور",
}


def normalize(text: str) -> str:
    return _MARKS.sub("", text.lower()).translate(_LETTERS)


def _light_stem(word: str) -> str:
    """Remove the small pieces Arabic glues to a word: وال، بال، ال … and ـها، ـين."""
    for prefix in ("وال", "بال", "فال", "كال", "لل", "ال"):
        if word.startswith(prefix) and len(word) - len(prefix) >= 3:
            word = word[len(prefix):]
            break
    for suffix in ("كم", "ها", "هم", "نا", "ين", "ون", "ات", "ي"):
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            return word[: -len(suffix)]
    return word


def terms(text: str) -> list[str]:
    """The words that carry meaning, in one common form."""
    found = []
    for word in _WORD.findall(normalize(text)):
        if word in STOP_WORDS:
            continue
        stem = _light_stem(word)
        found.append(_SAME.get(word, _SAME.get(stem, stem)))
    return found
