import { useEffect, useState } from "react";
import { Keyboard, KeyboardEvent, Platform } from "react-native";

export interface KeyboardState {
  keyboardVisible: boolean;
  keyboardHeight: number;
}

/**
 * Tracks active software keyboard visibility and height across iOS and Android
 * (including edge-to-edge modals where KeyboardAvoidingView alone can miscalculate).
 */
export function useKeyboardState(): KeyboardState {
  const [state, setState] = useState<KeyboardState>({
    keyboardVisible: false,
    keyboardHeight: 0,
  });

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const onShow = (e: KeyboardEvent) => {
      const height = e.endCoordinates?.height ?? 0;
      setState({ keyboardVisible: true, keyboardHeight: height });
    };

    const onHide = () => {
      setState({ keyboardVisible: false, keyboardHeight: 0 });
    };

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return state;
}
