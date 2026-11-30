interface Props {

  response: string;
}

export function BemaxResponsePanel(
  props: Props
) {

  return (

    <section>

      <h3>
        Response
      </h3>

      <div>

        {props.response}

      </div>

    </section>
  );
}
