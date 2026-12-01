import Cards from 'react-credit-cards-2'
import 'react-credit-cards-2/dist/es/styles-compiled.css'

type Props = {
  number: string
  expiry: string
  cvc: string
  name: string
  focus: 'number' | 'expiry' | 'cvc' | 'name' | ''
}

export default function CardPreview({ number, expiry, cvc, name, focus }: Props) {
  return (
    <div className="cp">
      <span className="cp__tag">Admit one · Payment</span>
      <Cards
        number={number}
        expiry={expiry}
        cvc={cvc}
        name={name}
        focused={focus || undefined}
        placeholders={{ name: 'YOUR NAME' }}
      />
    </div>
  )
}