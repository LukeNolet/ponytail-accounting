# Ponytail Accounting (Canada) for Hermes installed

Enable it if you did not install with `--enable`:

```bash
hermes plugins enable ponytail-accounting
```

Restart Hermes or the gateway after enabling.

In shared gateways, restrict `/ponytail-ca` to trusted users with Hermes slash-command access controls; runtime mode is process-local.

Commands:

- `/ponytail-ca [lite|full|ultra|off]`
- `/ponytail-ca-review [target]`
- `/ponytail-ca-audit [target]`
- `/ponytail-ca-open [tag]`
- `/ponytail-ca-rates`
- `/ponytail-ca-help`

Bundled skills are available as `ponytail-accounting:ponytail-ca`, `ponytail-accounting:ponytail-ca-review`, `ponytail-accounting:ponytail-ca-audit`, `ponytail-accounting:ponytail-ca-open`, `ponytail-accounting:ponytail-ca-rates`, and `ponytail-accounting:ponytail-ca-help`.
