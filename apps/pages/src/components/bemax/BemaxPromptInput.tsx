import {
  useState
} from "react";

interface Props {

  onSubmit(
    prompt: string
  ): void;

  loading: boolean;
}

export function BemaxPromptInput(
  props: Props
) {

  const [prompt, setPrompt] =
    useState("");

  const submit = () => {

    if (!prompt.trim()) {
      return;
    }

    props.onSubmit(prompt);

    setPrompt("");
  };

  return (

    <div
      className="
      bemax-prompt
    "
    >

      <input

        value={prompt}

        onChange={(e) =>
          setPrompt(
            e.target.value
          )
        }

        placeholder="
         Ask BEEMAX...
        "

      />

      <button

        disabled={
          props.loading
        }

        onClick={
          submit
        }

      >

        Execute

      </button>

    </div>
  );
}
