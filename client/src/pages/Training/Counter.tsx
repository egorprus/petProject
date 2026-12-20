import { useState } from "react";

export const Counter = () => {
    const [counter, setCounter] = useState(0);

    return (
        <div>
            <span>Счетчик: {counter}</span>
            <button type="button" name="Plus" onClick={() => setCounter(counter => counter + 1)}>Plus</button>
        </div>
    )
};