// Sample content: used to seed Firestore from the admin panel, and as a fallback if Firestore can't be reached.
const item = (name, desc, category, weight, bestSeller = false) => ({ id: name, name, desc, category, weight, image: '', bestSeller })

export const sampleCategories = [
  { id: 'bridal-sets', name: 'Bridal Sets', slug: 'bridal-sets' },
  { id: 'bangles', name: 'Bangles', slug: 'bangles' },
  { id: 'rings', name: 'Rings', slug: 'rings' },
  { id: 'earrings', name: 'Earrings', slug: 'earrings' },
  { id: 'chains', name: 'Chains', slug: 'chains' },
  { id: 'kids', name: 'Kids Collection', slug: 'kids' },
]

export const sampleProducts = [
  item('Bridal Necklace Set', 'Heavy 21K set with matching earrings and tikka.', 'bridal-sets', '45 g'),
  item('Classic Gold Bangles', 'Hand-finished bangles, sold in pairs.', 'bangles', '30 g'),
  item('Diamond-Cut Rings', 'Everyday and occasion rings in 21K.', 'rings', '6 g'),
  item('Jhumka Earrings', 'Traditional jhumkas with fine detailing.', 'earrings', '10 g'),
  item('Gold Chains', 'Light and heavy chains for men and women.', 'chains', '15 g'),
  item('Kids Gold Collection', 'Small, safe pieces made for gifting.', 'kids', '4 g'),
  item('Royal Bridal Set', 'Our most ordered wedding set.', 'bridal-sets', '60 g', true),
  item('Kundan Bangles', 'A customer favourite for Eid and weddings.', 'bangles', '36 g', true),
  item('Signature Solitaire Ring', 'Simple, light, and easy to wear daily.', 'rings', '5 g', true),
  item('Rope Chain', 'Strong 21K chain with a clean finish.', 'chains', '20 g', true),
]

export const sampleReviews = [
  { id: 1, name: 'Sana Farooq', text: 'We bought my wedding set here. The gold was exactly as promised and the family felt looked after from start to finish.' },
  { id: 2, name: 'Imran Qureshi', text: 'Honest weight, honest price, no pressure. I have been buying from here for years and have never had to doubt a purchase.' },
  { id: 3, name: 'Hina Malik', text: 'They remade my mother\u2019s old bangles into a modern design. The finishing is beautiful and the staff were patient.' },
  { id: 4, name: 'Bilal Ahmed', text: 'I came in for a ring for my wife. They explained the 21K purity clearly and helped me pick the right size.' },
]
