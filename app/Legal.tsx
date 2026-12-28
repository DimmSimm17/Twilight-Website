import { legal } from '../lib/legal';
import PostDate from './news/PostDate';
import T from './T';

export type Section = { title: string; text?: string[]; list?: string[]; after?: string };

export default function Legal({ title, intro, sections }: { title: string; intro: string; sections: Section[] }) {
  return (
    <main className="wrap page page--text legal">
      <h1><T>{title}</T></h1>
      <p className="legal__date"><T>Last updated:</T> <PostDate date={legal.updated} /></p>
      <div lang="en" dir="ltr">
        <p>{intro}</p>
        {sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.text?.map((text) => <p key={text}>{text}</p>)}
            {section.list && <ul>{section.list.map((text) => <li key={text}>{text}</li>)}</ul>}
            {section.after && <p>{section.after}</p>}
          </section>
        ))}
        <section>
          <h2>Contact us</h2>
          <p>{legal.owner ? `${legal.owner}, trading as Twilight Games` : 'Twilight Games'}</p>
          <p>{legal.state}, Australia</p>
          <p><a href={`mailto:${legal.email}`}>{legal.email}</a></p>
        </section>
      </div>
    </main>
  );
}
