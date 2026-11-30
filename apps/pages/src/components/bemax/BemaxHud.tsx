import {
  useNavigate
} from "react-router-dom";

import {
  useState
} from "react";

import {
  parseIntent
} from "../../bemax/routing/intent-parser";

import {
  routePortalIntent
} from "../../bemax/routing/portal-router";

import {
  BemaxPromptInput
} from "./BemaxPromptInput";

import {
  BemaxResponsePanel
} from "./BemaxResponsePanel";

export function BemaxHud() {

  const navigate =
    useNavigate();

  const [loading,
    setLoading] =
    useState(false);

  const [response,
    setResponse] =
    useState("");

  async function handlePrompt(
    prompt: string
  ) {

    const intent =
      parseIntent(
        prompt
      );

    if (
      intent.type ===
      "navigate"
    ) {

      routePortalIntent(
        intent.target,
        navigate
      );

      setResponse(
        `Opening ${intent.target}`
      );

      return;
    }

    setLoading(true);

    try {

      const result =
        await fetch(
          "/api/bemax/chat",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body:
              JSON.stringify({

                conversationId:
                  crypto.randomUUID(),

                message:
                  prompt
              })
          }
        );

      const json =
        await result.json();

      setResponse(
        json.response ??
        "No response"
      );

    } finally {

      setLoading(false);
    }
  }

  return (

    <div
      className="
      bemax-hud
    "
    >

      <BemaxPromptInput

        loading={loading}

        onSubmit={
          handlePrompt
        }

      />

      <BemaxResponsePanel

        response={
          response
        }

      />

    </div>
  );
}
