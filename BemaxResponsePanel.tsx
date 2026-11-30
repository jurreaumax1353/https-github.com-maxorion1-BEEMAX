interface Props {
  response: string;
}

export function BemaxResponsePanel(
  props: Props
) {

  return (

    <section>

      <h2>
        Response
      </h2>

      <pre>
        {props.response}
      </pre>

    </section>
  );
}
