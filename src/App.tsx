import { useEffect, useMemo, useState } from "react";
import "./App.css";
import questions from "../questions.json";
import {
  Container,
  Button,
  Stack,
  Heading,
  Text,
  Box,
  Image,
  Alert,
  AlertIcon,
  AlertDescription,
} from "@chakra-ui/react";
import logo from "./assets/wset.svg";
import { useLocalStorageReducer } from "./useLocalStorageReducer";
import Chart from "./Chart";

type Question = {
  correct_answer?: string;
  question_number?: number;
  question_text: string;
  reasoning?: string;
  options: {
    a?: string;
    b?: string;
    c?: string | undefined;
    d?: string | undefined;
  };
};
type Answer = {
  answer: string;
  question: Question;
  correct: boolean;
};
export type HistoryData = Record<string, Record<number, Answer>>;
type State = {
  history?: HistoryData;
  current?: Record<number, Answer>;
};
type Action =
  | {
      type: "ANSWER";
      questionNumber: number;
      answer: string;
      question: Question;
    }
  | { type: "RESET" };

const reducer = (state: State, action: Action) => {
  if (action.type === "ANSWER") {
    return {
      ...state,
      current: {
        ...state.current,
        [action.questionNumber]: {
          answer: action.answer,
          correct: action.answer == action.question.correct_answer,
          question: action.question,
        },
      },
    };
  }
  if (action.type === "RESET") {
    if (!state.current) {
      return state;
    }
    return {
      history: { ...state.history, [new Date().toISOString()]: state.current },
    };
  }
  return state;
};

function App() {
  const [state, dispatch] = useLocalStorageReducer<State, Action>(reducer, {});
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [visible, setVisible] = useState(false);

  const allQuestions: Question[] = useMemo(
    () =>
      questions.sections
        .flatMap((section) => section.chapters)
        .find((chapter) => chapter.chapter_title === selectedChapter)
        ?.questions || [],
    [selectedChapter]
  );

  useEffect(() => {
    setQuestionNumber(allQuestions?.[0]?.question_number || 1);
  }, [allQuestions]);

  const answerKeys = state.current
    ? Object.keys(state.current).map(Number)
    : [];

  const currentQuestion = allQuestions?.find(
    (question) => question.question_number === questionNumber
  );
  const currentAnswer =
    questionNumber === answerKeys[answerKeys.length - 1] && state.current
      ? state.current[questionNumber].answer
      : "";

  const correct =
    state.current &&
    Object.values(state.current).reduce(
      (acc, val) => (val.correct ? acc + 1 : acc),
      0
    );

  return (
    <Container>
      <Stack>
        <Stack direction="row" justifyContent="center" alignItems="center">
          <Image src={logo} width={100} />
          <div
            style={{ cursor: "pointer" }}
            onClick={() => {
              setSelectedChapter(null);
              dispatch({ type: "RESET" });
            }}
          >
            <Heading as="h1">WSET 2</Heading>
          </div>
        </Stack>
        {!selectedChapter && (
          <Stack>
            <Heading as="h3" size="md">
              Select Chapter
            </Heading>
            {questions.sections
              .flatMap((section) => section.chapters)
              .map((chapter) => (
                <div
                  key={chapter.chapter_title}
                  onClick={() => setSelectedChapter(chapter.chapter_title)}
                  style={{
                    cursor: "pointer",
                    padding: 10,
                    border: "1px solid #000",
                    borderRadius: 5,
                  }}
                >
                  {chapter.chapter_title} ({chapter.questions.length})
                </div>
              ))}
          </Stack>
        )}
        {selectedChapter && (
          <Box>
            {!currentQuestion && (
              <div>
                <h1>
                  {correct} / {allQuestions.length}
                </h1>
                {state.current &&
                  Object.entries(state.current).map(([key, val]) => (
                    <div>
                      {key} {val.correct ? "Correct" : "Wrong"} –{" "}
                      {val.question.correct_answer}
                    </div>
                  ))}
              </div>
            )}
            {currentQuestion && (
              <Stack>
                <Text fontSize="lg">{currentQuestion.question_text}</Text>
                {visible &&
                  Object.entries(currentQuestion.options).map(
                    ([key, option]) => (
                      <Button
                        size="lg"
                        height="75px"
                        isDisabled={!!currentAnswer}
                        style={{
                          padding: 10,
                          whiteSpace: "normal",
                          wordWrap: "break-word",
                          color:
                            currentAnswer === currentQuestion.correct_answer &&
                            currentAnswer === key
                              ? "green"
                              : currentAnswer === key
                              ? "red"
                              : "",
                        }}
                        onClick={() => {
                          dispatch({
                            type: "ANSWER",
                            questionNumber: questionNumber,
                            answer: key,
                            question: currentQuestion,
                          });
                        }}
                        key={key}
                      >
                        {key}: {option}
                      </Button>
                    )
                  )}
                {!visible && (
                  <Button
                    size="lg"
                    height="300px"
                    style={{
                      padding: 10,
                      whiteSpace: "normal",
                    }}
                    onClick={() => {
                      setVisible(true);
                    }}
                  >
                    Show
                  </Button>
                )}
                {currentAnswer && currentQuestion.reasoning && (
                  <Alert
                    status={
                      currentAnswer === currentQuestion.correct_answer
                        ? "success"
                        : "info"
                    }
                    variant="left-accent"
                    borderRadius="md"
                  >
                    <AlertIcon />
                    <AlertDescription>
                      {currentQuestion.reasoning}
                    </AlertDescription>
                  </Alert>
                )}
                <Box>
                  {currentAnswer && (
                    <Button
                      colorScheme="blue"
                      onClick={() => {
                        setQuestionNumber(questionNumber + 1);
                        setVisible(false);
                      }}
                    >
                      Next {">"}
                    </Button>
                  )}
                </Box>
              </Stack>
            )}
          </Box>
        )}
      </Stack>
      {state?.history && !selectedChapter && <Chart jsonData={state.history} />}
    </Container>
  );
}

export default App;
