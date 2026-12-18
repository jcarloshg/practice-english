from pydantic import BaseModel

from ...domain.audio import Audio


class AudioOut(BaseModel):
    id: int
    name: str
    relative_path: str
    script: str
    created_at: str | None = None
    updated_at: str | None = None

    @classmethod
    def from_domain(cls, audio: Audio) -> "AudioOut":
        return cls(
            id=audio.id,
            name=audio.name,
            relative_path=audio.relative_path.value,
            script=audio.script,
            created_at=audio.created_at,
            updated_at=audio.updated_at,
        )
