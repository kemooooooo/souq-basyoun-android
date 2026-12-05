// Small stand-in for the hosted File components, so the same App.tsx runs on any static host.
import React from 'react';

type RouterValue = { path: string; navigate: (to: string) => void };

const RouterCtx = React.createContext<RouterValue>({ path: '/', navigate: () => {} });

const readPath = () => {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return '/';
    return raw.startsWith('/') ? raw : '/' + raw;
};

export function FileRouter({ children }: { children: React.ReactNode }) {
    const [path, setPath] = React.useState(readPath);

    React.useEffect(() => {
        const onHash = () => {
            setPath(readPath());
            window.scrollTo(0, 0);
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    const navigate = React.useCallback((to: string) => {
        if (readPath() === to) {
            window.scrollTo(0, 0);
            return;
        }
        window.location.hash = to;
    }, []);

    return <RouterCtx.Provider value={{ path, navigate }}>{children}</RouterCtx.Provider>;
}

export const usePath = () => React.useContext(RouterCtx).path;

export function FileCard({ children, lang, dir }: { children: React.ReactNode; lang?: string; dir?: string }) {
    return (
        <div className="file-card" lang={lang} dir={dir}>
            {children}
        </div>
    );
}

export function Link({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) {
    const { navigate } = React.useContext(RouterCtx);
    return (
        <a
            href={'#' + to}
            className={className}
            onClick={(event) => {
                event.preventDefault();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}

export function NavLink({ to, className, children, end }: { to: string; className?: string; children: React.ReactNode; end?: boolean }) {
    const { path, navigate } = React.useContext(RouterCtx);
    const active = end ? path === to : path === to || path.startsWith(to + '/');
    return (
        <a
            href={'#' + to}
            className={className}
            aria-current={active ? 'page' : undefined}
            onClick={(event) => {
                event.preventDefault();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}

export function Routes({ children }: { children: React.ReactNode }) {
    const { path } = React.useContext(RouterCtx);
    let match: React.ReactNode = null;
    React.Children.forEach(children, (child) => {
        if (match || !React.isValidElement(child)) return;
        const props = child.props as { path?: string; element?: React.ReactNode };
        if (props.path === path) match = props.element;
    });
    return <>{match}</>;
}

export function Route(_props: { path: string; element: React.ReactNode }) {
    return null;
}

export function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {children}
        </a>
    );
}

export function Closing({ children }: { children: React.ReactNode }) {
    return <p className="sq-closing">{children}</p>;
}
