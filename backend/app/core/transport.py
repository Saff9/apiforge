from ipaddress import ip_address


def is_loopback_host(hostname: str | None) -> bool:
    if not hostname:
        return False
    if hostname.lower() == "localhost":
        return True

    try:
        return ip_address(hostname).is_loopback
    except ValueError:
        return False
