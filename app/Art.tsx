import type { Item } from '../lib/catalog';

export default function Art({ item }: { item: Item }) {
  return <div className="art">{item.image && <img src={item.image} alt="" />}</div>;
}
