
import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const hostname = request.nextUrl.hostname;

  if (hostname === "launch.blockscanbsc.xyz") {
    const url = request.nextUrl.clone();

    if (url.pathname === "/") {
      url.pathname = "/launch";
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
