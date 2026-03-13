import { useReducer, useEffect, Reducer } from "react";

export const useLocalStorageReducer = <S, A>(
  reducer: Reducer<S, A>,
  initialState: S
) => {
  const [state, dispatch] = useReducer(reducer, initialState, () => {
    const localData = localStorage.getItem("myState");
    return localData ? JSON.parse(localData) : initialState;
  });

  useEffect(() => {
    localStorage.setItem("myState", JSON.stringify(state));
  }, [state]);

  return [state, dispatch] as const;
};
