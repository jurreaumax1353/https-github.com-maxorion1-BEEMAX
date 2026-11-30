import { useState } from "react";

import { BemaxPromptInput }
from "./BemaxPromptInput";

import { BemaxResponsePanel }
from "./BemaxResponsePanel";

export function BemaxHud() {

  const [response, setResponse] =
    useState("");

  return (

    <div className="bemax-hud">

      <BemaxPromptInput
        onResponse={setResponse}
      />

      <BemaxResponsePanel
        response={response}
      />

    </div>
  );
}
