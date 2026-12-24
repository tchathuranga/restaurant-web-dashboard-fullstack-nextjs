import { NextRequest, NextResponse } from 'next/server';
import { errorMessage } from '@/server/http';
import { prisma, withLegacyId } from '@/server/prisma';
import { BANNER_PAGE_KEYS } from '@/constants/siteBanners';
import {
  BANNER_SUBTITLE_MAX_LENGTH,
  BANNER_TITLE_MAX_LENGTH,
  isValidSubtitleLink,
} from '@/constants/bannerFields';
import { BannerSettings } from '@/types/siteBanner';

export const dynamic = 'force-dynamic';

// GET banner images, subtitle links, titles and subtitles, each keyed by page
export async function GET() {
  try {
    const banners = await prisma.siteBanner.findMany();
    const data: BannerSettings = { images: {}, links: {}, titles: {}, subtitles: {} };
    for (const banner of banners) {
      data.images[banner.page] = banner.images as string[];
      data.links[banner.page] = banner.subtitleLink;
      data.titles[banner.page] = banner.title;
      data.subtitles[banner.page] = banner.subtitle;
    }
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: errorMessage(error, 'Failed to fetch banners') },
      { status: 500 }
    );
  }
}

// PUT replace one page's banner images, title, subtitle and subtitle link. An empty image list, title or subtitle
// restores the website's built-in one; an empty link hides the subtitle.
export async function PUT(request: NextRequest) {
  try {
    const { page, images, subtitleLink: rawLink = '', title: rawTitle = '', subtitle: rawSubtitle = '' } =
      await request.json();

    if (!BANNER_PAGE_KEYS.includes(page)) {
      return NextResponse.json({ success: false, error: 'Unknown page' }, { status: 400 });
    }
    if (!Array.isArray(images) || images.some((url) => typeof url !== 'string' || !/^https:\/\//.test(url))) {
      return NextResponse.json({ success: false, error: 'Images must be a list of https URLs' }, { status: 400 });
    }
    const subtitleLink = typeof rawLink === 'string' ? rawLink.trim() : '';
    if (typeof rawLink !== 'string' || !isValidSubtitleLink(subtitleLink)) {
      return NextResponse.json(
        { success: false, error: 'The subtitle link must be a site path like /food-menu or a full http(s) URL' },
        { status: 400 }
      );
    }

    if (typeof rawTitle !== 'string' || typeof rawSubtitle !== 'string') {
      return NextResponse.json({ success: false, error: 'Title and subtitle must be text' }, { status: 400 });
    }
    const title = rawTitle.trim();
    const subtitle = rawSubtitle.trim();
    if (title.length > BANNER_TITLE_MAX_LENGTH || subtitle.length > BANNER_SUBTITLE_MAX_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error: `The title can be up to ${BANNER_TITLE_MAX_LENGTH} characters and the subtitle up to ${BANNER_SUBTITLE_MAX_LENGTH}`,
        },
        { status: 400 }
      );
    }

    const fields = { images, subtitleLink, title, subtitle };
    const banner = await prisma.siteBanner.upsert({
      where: { page },
      create: { page, ...fields },
      update: fields,
    });

    return NextResponse.json(
      { success: true, data: withLegacyId(banner), message: 'Banner saved successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: errorMessage(error, 'Failed to save banner') },
      { status: 500 }
    );
  }
}
