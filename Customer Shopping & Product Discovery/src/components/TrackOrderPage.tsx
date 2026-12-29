 import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Check, Package, Truck, MapPin, Phone, Download, RotateCcw, X, MessageCircle, ChevronRight } from 'lucide-react'
import { getMockOrders, getOrderItemDetails, updateMockOrderStatus, addOrderNotification, type MockOrderStatus } from '../data/orders'

const stages: MockOrderStatus[] = ['Order Placed', 'Order Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered']
const formatPrice = (value: number) => `₹${value.toLocaleString('en-IN')}`

export default function TrackOrderPage({ onNavigate, initialOrderId }: { onNavigate: (path: string) => void; initialOrderId?: string }) {
  const [orders, setOrders] = useState(getMockOrders)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(() => {
    const savedOrders = getMockOrders()
    return initialOrderId && savedOrders.some((order) => order.id === initialOrderId)
      ? initialOrderId
      : savedOrders[0]?.id ?? ''
  })
  const [supportOpen, setSupportOpen] = useState(false)

  useEffect(() => {
    localStorage.removeItem('baggrabs-track-order-id')
  }, [])

  const filtered = useMemo(() => orders.filter((order) => `${order.id} ${order.trackingNumber}`.toLowerCase().includes(query.trim().toLowerCase())), [orders, query])
  const selected = filtered.find((order) => order.id === selectedId) ?? filtered[0] ?? orders[0]

  const cancelOrder = () => {
    if (!selected || ['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].includes(selected.deliveryStatus)) return
    updateMockOrderStatus(selected.id, 'Cancelled')
    const next = getMockOrders()
    setOrders(next)
    addOrderNotification({ id: `note-${selected.id}-cancelled`, title: 'Order cancelled', text: `${selected.id} was cancelled successfully.`, time: 'Just now', unread: true })
  }

  const downloadInvoice = () => {
    if (!selected) return
    const details = getOrderItemDetails(selected).map(({ item, product }) => `${product.name} x${item.quantity} — ${formatPrice(product.price * item.quantity)}`).join('\n')
    const invoice = `BAGGRABS DIGITAL INVOICE\n\nOrder ID: ${selected.id}\nDate: ${selected.date}\nPayment: ${selected.paymentMethod} — ${selected.paymentStatus}\nAddress: ${selected.address}\n\n${details}\n\nOrder total: ${formatPrice(selected.amount)}${selected.giftCardAmount ? `\nGift card applied: ${formatPrice(selected.giftCardAmount)}` : ''}${selected.amountDue !== undefined ? `\nAmount due: ${formatPrice(selected.amountDue)}` : ''}\n`
    const url = URL.createObjectURL(new Blob([invoice], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `Baggrabs-${selected.id}-invoice.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const currentStageIndex = selected ? (stages.includes(selected.deliveryStatus as MockOrderStatus) ? stages.indexOf(selected.deliveryStatus as MockOrderStatus) : -1) : -1

  return (
    <div className="tracking-page">
      <section className="tracking-heading"><div><p>ORDER JOURNEY</p><h1>Track your <em>order.</em></h1><span>Search by order ID or shipment tracking number.</span></div><div className="tracking-search"><Search size={18}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Enter order ID or tracking number"/><button onClick={() => setSelectedId(filtered[0]?.id ?? '')}>Track</button></div></section>

      <div className="tracking-layout">
        <aside className="tracking-order-list"><p>YOUR ORDERS</p>{filtered.map((order) => <button key={order.id} className={selected?.id === order.id ? 'active' : ''} onClick={() => setSelectedId(order.id)}><div><span>{order.id}</span><strong>{order.deliveryStatus}</strong></div><small>{order.date}</small><b>{formatPrice(order.amount)}</b><ChevronRight size={16}/></button>)}</aside>

        {selected ? <main className="tracking-detail">
          <div className="tracking-detail-heading"><div><p>ORDER {selected.id}</p><h2>{selected.deliveryStatus}</h2><span>Estimated delivery: {selected.estimatedDelivery}</span></div><span className={`tracking-status status-${selected.deliveryStatus.toLowerCase().replaceAll(' ', '-')}`}>{selected.deliveryStatus}</span></div>

          <div className="tracking-timeline">{stages.map((stage, index) => { const completed = selected.deliveryStatus === 'Cancelled' ? false : index < currentStageIndex; const current = !completed && index === currentStageIndex; return <div key={stage} className={completed ? 'completed' : current ? 'current' : 'upcoming'}><div className="timeline-node">{completed ? <Check size={14}/> : current ? <Package size={14}/> : index}</div><span>{stage}</span></div> })}</div>

          {selected.deliveryStatus === 'Cancelled' && <div className="tracking-cancelled"><X/> This order has been cancelled. The payment status is refunded.</div>}

          <div className="tracking-content-grid">
            <section className="tracking-shipment"><p>SHIPMENT DETAILS</p><h3>Delivery progress</h3><div className="shipment-route"><div><Truck/><span><strong>{selected.courier}</strong><small>Courier partner</small></span></div><div><Package/><span><strong>{selected.trackingNumber}</strong><small>Tracking number</small></span></div><div><MapPin/><span><strong>{selected.address}</strong><small>Delivery address</small></span></div></div></section>

            <section className="tracking-summary"><p>ORDER SUMMARY</p>{getOrderItemDetails(selected).map(({ item, product }) => <div className="tracking-item" key={item.key}><img src={product.image} alt={product.name}/><span><strong>{product.name}</strong><small>{item.quantity} × {formatPrice(product.price)}</small></span></div>)}<div className="tracking-total"><span>Payment</span><strong>{selected.paymentMethod} · {selected.paymentStatus}</strong></div><div className="tracking-total"><span>Order total</span><strong>{formatPrice(selected.amount)}</strong></div>{selected.giftCardAmount ? <div className="tracking-total"><span>Gift card applied</span><strong>−{formatPrice(selected.giftCardAmount)}</strong></div> : null}{selected.amountDue !== undefined && selected.amountDue !== selected.amount ? <div className="tracking-total"><span>Amount due</span><strong>{formatPrice(selected.amountDue)}</strong></div> : null}</section>
          </div>

          <div className="tracking-actions"><button disabled={['Shipped','Out for Delivery','Delivered','Cancelled'].includes(selected.deliveryStatus)} onClick={cancelOrder}>Cancel Order</button><button onClick={downloadInvoice}><Download size={15}/> Download Invoice</button><button onClick={() => setSupportOpen(true)}><Phone size={15}/> Contact Support</button><button onClick={() => onNavigate('/shop')}><RotateCcw size={15}/> Reorder</button></div>
        </main> : <div className="tracking-empty"><Package/><h2>No matching order found</h2><button onClick={() => setQuery('')}>View All Orders</button></div>}
      </div>

      <AnimatePresence>{supportOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSupportOpen(false)}><motion.div className="tracking-support-modal" initial={{ y: 20, scale: .96 }} animate={{ y: 0, scale: 1 }} onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSupportOpen(false)}><X/></button><MessageCircle/><p>ORDER SUPPORT</p><h2>How can we <em>help?</em></h2><span>For {selected?.id}, we can assist with delivery, exchange and payment enquiries.</span><button onClick={() => setSupportOpen(false)}>Simulate WhatsApp Update</button></motion.div></motion.div>}</AnimatePresence>
    </div>
  )
}
