# Local TLS

Install [mkcert](https://github.com/FiloSottile/mkcert#installation) and check that `mkcert -version` works in the terminal where you run SweetLink. On macOS, Homebrew provides `mkcert` and `nss`. On Windows, add the absolute directory containing `mkcert.exe` to PATH.

Run `pnpm sweetlink:daemon` in this repository or `sweetlinkd` from an installed package. On first startup the daemon invokes `mkcert -install`, then generates a certificate for localhost and the loopback addresses. The operating system may ask you to confirm trust. The daemon reuses the pair in `~/.sweetlink/certs/localhost-cert.pem` and `localhost-key.pem` on later starts.

If the CLI reports certificate errors, check the following.

- Run `pnpm sweetlink trust-ca` from source to repeat the CA installation. This command does not regenerate the daemon's certificate.
- Visit https://localhost:4455/healthz in the profile you intend to use. Confirm that the certificate belongs to your local CA. A healthy daemon returns a JSON status of `ok`.
- Run `mkcert -CAROOT` to find the CA directory. Set `SWEETLINK_CAROOT` to that directory or `SWEETLINK_CA_PATH` to the CA certificate file for the CLI. These options do not change the daemon certificate paths.
- If the [demo](../examples/basic-web/README.md) reports an untrusted connection, remember that its server probes TLS using Node. For a private CA, set `NODE_EXTRA_CA_CERTS` to the path to `rootCA.pem` before starting the example server, then retry the check.

The [signing secret](backend.md) is separate from TLS. Never share the private key for the daemon or the local CA.
