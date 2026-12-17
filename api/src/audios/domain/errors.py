class InvalidRelativePath(ValueError):
    pass


class AudioNotFound(Exception):
    pass


class InvalidWord(ValueError):
    pass


class WordNotInScript(Exception):
    pass


class AudioAlreadyExists(Exception):
    pass


class UnsupportedAudioFile(ValueError):
    pass
