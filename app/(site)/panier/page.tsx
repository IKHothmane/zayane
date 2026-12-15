import OrderForm from '@/components/order/OrderForm'

export default function Cart() {
  return (
    <div className="wrap page">
      <h1 className="mb-8 text-4xl">Votre commande</h1>
      <div className="max-w-lg">
        <OrderForm />
      </div>
    </div>
  )
}
