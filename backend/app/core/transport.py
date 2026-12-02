from ipaddress import ip_address

from fastapi import Request


def is_loopback_host(hostname: str | None) -> bool:
    if not hostname:
        return False
    if hostname.lower() == "localhost":
        return True

    try:
        return ip_address(hostname).is_loopback
    except ValueError:
        return False


def is_https_request(request: Request) -> bool:
    forwarded_proto = request.headers.get("x-forwarded-proto", "")
    scheme = forwarded_proto.split(",")[0].strip().lower() or request.url.scheme
    return scheme == "https"
