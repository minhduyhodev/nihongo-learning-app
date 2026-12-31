from fastapi import APIRouter, FastAPI, Request, Response

from . import plan, study
from .db import COOKIE, Current, Database, find_learner, new_learner
from .learning import PLACEMENT, grade
from .schemas import Placement, Preferences, Profile, Quiz, Submission

app = FastAPI(title="NihonUp", version="1")
api = APIRouter(prefix="/api/v1")


@app.middleware("http")
async def private_responses(request: Request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@api.post("/session")
def session(
    data: Preferences, request: Request, response: Response, db: Database
) -> Profile:
    learner = find_learner(db, request.cookies.get(COOKIE), lock=True)
    if not learner:
        learner, token = new_learner(db)
        response.set_cookie(
            COOKIE,
            token,
            httponly=True,
            samesite="lax",
            secure=request.url.scheme == "https",
            max_age=365 * 86400,
        )
    learner.goal = data.goal
    learner.exam_date = data.examDate
    learner.minutes = data.minutesPerDay
    learner.placement = data.placement
    db.flush()
    return Profile(learnerId=learner.id, **data.model_dump())


@api.get("/placement")
def placement(learner: Current) -> Quiz:
    return Quiz(questions=PLACEMENT)


@api.post("/placement")
def recommend(data: Submission, learner: Current) -> Placement:
    if grade(PLACEMENT, data.answers).passed:
        return Placement(
            startingLevel="N5",
            recommendationVi="Bạn có thể hướng tới N5. Hãy làm quiz Nhập môn để mở từng bài.",
        )
    return Placement(
        startingLevel="starter",
        recommendationVi="Bắt đầu với Hiragana và luyện đọc từng hàng.",
    )


api.include_router(study.router)
api.include_router(plan.router)
app.include_router(api)
