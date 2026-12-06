// Small stand-in for the hosted File components, so the same App.tsx runs on any static host.
import React from 'react';

type RouterValue = { path: string; navigate: (to: string) => void };

const RouterCtx = React.createContext<RouterValue>({ path: '/', navigate: () => {} });

// The last list-ish screen the user was on, so a shop's back link returns there and not always to the bazaar.
let returnPath = '/shops';
const rememberPath = (path: string) => {
    if (!path) return;
    if (path.startsWith('/shop/') || path.startsWith('/stats/') || path.startsWith('/v/')) return;
    if (path === '/') return;
    returnPath = path;
};
export const getReturnPath = () => returnPath;

// A page served by the Functions (a shop, the numbers page) hands the app its route, so it opens
// straight on that screen without a redirect. It is read once.
const takeInitialPath = (): string => {
    const holder = window as unknown as { __SQ_PATH__?: string };
    const value = typeof holder.__SQ_PATH__ === 'string' ? holder.__SQ_PATH__ : '';
    if (value) delete holder.__SQ_PATH__;
    return value;
};

const readPath = () => {
    const start = takeInitialPath();
    if (start) return start.startsWith('/') ? start : '/' + start;
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return '/';
    return raw.startsWith('/') ? raw : '/' + raw;
};

export function FileRouter({ children }: { children: React.ReactNode }) {
    const [path, setPath] = React.useState(readPath);
    const pathRef = React.useRef(path);
    pathRef.current = path;
    rememberPath(path);

    React.useEffect(() => {
        const onHash = () => {
            setPath(readPath());
            window.scrollTo(0, 0);
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    const navigate = React.useCallback((to: string) => {
        rememberPath(path);
        if (path === to) {
            window.scrollTo(0, 0);
            return;
        }
        // Coming from a real page address (/shop/...) the first move inside the app goes to the hash,
        // so the address bar does not end up with two paths in it.
        if (!window.location.hash && window.location.pathname !== '/') {
            window.history.replaceState(null, '', '/#' + to);
            setPath(to);
            window.scrollTo(0, 0);
            return;
        }
        window.location.hash = to;
    }, [path]);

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

export function NavLink({ to, className, children, end, also }: { to: string; className?: string; children: React.ReactNode; end?: boolean; also?: string[] }) {
    const { path, navigate } = React.useContext(RouterCtx);
    const extra = also ? also.includes(path) : false;
    const active = extra || (end ? path === to : path === to || path.startsWith(to + '/'));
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
