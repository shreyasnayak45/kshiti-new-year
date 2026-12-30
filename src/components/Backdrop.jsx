import { shade } from '../art.js'

/* The table the letter lies on: warm window light, and leaves moving outside it. */
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop-light" />
      <img className="backdrop-shade" src={shade} alt="" />
      <div className="backdrop-grain" />
    </div>
  )
}
