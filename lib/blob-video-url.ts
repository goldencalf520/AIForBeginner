import {
  issueSignedToken,
  presignUrl,
  type IssuedSignedToken,
  type PresignUrlOptions,
  type PresignUrlResult,
} from "@vercel/blob";

type IssueSignedToken = (options: {
  pathname: string;
  operations: ["get"];
}) => Promise<IssuedSignedToken>;

type PresignPrivateGetUrl = (
  token: Pick<IssuedSignedToken, "clientSigningToken" | "delegationToken">,
  options: PresignUrlOptions & { access: "private" }
) => Promise<PresignUrlResult>;

export interface BlobVideoUrlDeps {
  issueSignedToken: IssueSignedToken;
  presignUrl: PresignPrivateGetUrl;
}

const defaultDeps: BlobVideoUrlDeps = {
  issueSignedToken,
  presignUrl,
};

function privateBlobPathname(src: string): string | null {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  if (!url.hostname.endsWith(".private.blob.vercel-storage.com")) {
    return null;
  }
  return decodeURIComponent(url.pathname.replace(/^\/+/, ""));
}

export async function getPlayableVideoUrl(
  src: string,
  deps: BlobVideoUrlDeps = defaultDeps
): Promise<string> {
  const pathname = privateBlobPathname(src);
  if (!pathname) return src;

  const signedToken = await deps.issueSignedToken({
    pathname,
    operations: ["get"],
  });
  const { presignedUrl } = await deps.presignUrl(signedToken, {
    access: "private",
    operation: "get",
    pathname,
  });
  return presignedUrl;
}
