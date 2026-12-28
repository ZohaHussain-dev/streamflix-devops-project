import { usePageTitle } from '../catalogue.js';

const STEPS = [
  { name: 'Write', tools: 'Git and GitHub', text: 'Every change starts on its own branch and is reviewed in a pull request before it joins the project.' },
  { name: 'Check', tools: 'Jest, SonarQube and Trivy', text: 'Jenkins and GitHub Actions test the code, look for weak spots and scan the images for known security problems.' },
  { name: 'Try it', tools: 'Playwright, Selenium and Pylenium', text: 'Real browsers create an account, open a movie and save it, just like a visitor would.' },
  { name: 'Pack', tools: 'Docker and Amazon ECR', text: 'The website, the backend and the database each run in their own container.' },
  { name: 'Run', tools: 'Kubernetes on AWS', text: 'Two copies of the website and the backend stay online. If one stops, a new one replaces it.' },
  { name: 'Watch', tools: 'Prometheus and Grafana', text: 'Speed, traffic and server load are measured all the time, with an alert when the website goes down.' },
];

export default function About() {
  usePageTitle('How it’s built');
  return (
    <div className="page about">
      <h1>How Streamflix gets from a laptop to this page</h1>
      <p className="lead">The movies are made up. The way they reach you is real: no one copies files to a server by hand.</p>
      <ol className="steps">
        {STEPS.map((s) => (
          <li key={s.name}>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <p className="tools">{s.tools}</p>
          </li>
        ))}
      </ol>
      <p>The servers are created with Terraform and set up with Ansible.</p>
    </div>
  );
}
