import { useState } from "react";

interface Props {
  onResponse(
    response: string
  ): void;
}

export function BemaxPromptInput(
  props: Props
) {

  const [prompt, setPrompt] =
    useState("");

  async function submit() {

    const response =
      await fetch(
        "/api/bemax/chat",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify({
            conversationId:
              crypto.randomUUID(),

            message: prompt
          })
        }
      );

    const json =
      await response.json();

    props.onResponse(
      json.response
    );
  }

  return (

    <div>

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
        onClick={
          submit
        }
      >
        Execute
      </button>

    </div>
  );
}
