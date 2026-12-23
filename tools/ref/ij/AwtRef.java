// What the JDK's own java.awt.geom does with the shapes ImageJ gives it, for Kurve's bench (FIJI_SPEC F.6): an oval's outline as
// straight lines (OvalRoi.getFloatPolygon, through ShapeRoi's single-precision path) and a composite selection turned or scaled
// (RoiRotator.rotateShape, RoiScaler.scaleShape). Only the JDK's classes are used, none of ImageJ's. Run by tools/ref/ij_select.py with
// `java AwtRef.java`: a job a line on stdin (oval x y w h | turn angle xc yc RINGS | scale sx sy centred RINGS, RINGS the number of
// outlines, then for each its number of corners and their x and y), the outlines a line on stdout, written the same way.
import java.awt.Rectangle;
import java.awt.Shape;
import java.awt.geom.AffineTransform;
import java.awt.geom.Ellipse2D;
import java.awt.geom.GeneralPath;
import java.awt.geom.PathIterator;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class AwtRef {
  static int bx, by, bw, bh;                                   // a ShapeRoi's whole-number place and size
  static GeneralPath based(Shape s) { Rectangle r = s.getBounds(); bx = r.x; by = r.y; bw = r.width; bh = r.height;
    AffineTransform at = new AffineTransform(); at.translate(-bx, -by); return new GeneralPath(at.createTransformedShape(s)); }
  static String lines(Shape s, float ox, float oy) { List<List<Float>> out = new ArrayList<>(); List<Float> cur = null; float[] c = new float[6];
    for (PathIterator it = s.getPathIterator(new AffineTransform(), 0.1); !it.isDone(); it.next()) { int t = it.currentSegment(c);
      if (t == PathIterator.SEG_MOVETO) { cur = new ArrayList<>(); out.add(cur); }
      if (t != PathIterator.SEG_CLOSE) { cur.add(c[0]); cur.add(c[1]); }
      else { int n = cur.size(); if (n > 2 && cur.get(n - 2).equals(cur.get(0)) && cur.get(n - 1).equals(cur.get(1))) { cur.remove(n - 1); cur.remove(n - 2); } } }
    StringBuilder b = new StringBuilder().append(out.size());
    for (List<Float> p : out) { b.append(' ').append(p.size() / 2); for (int i = 0; i < p.size(); i += 2) b.append(' ').append((double) (float) (p.get(i) + ox)).append(' ').append((double) (float) (p.get(i + 1) + oy)); }
    return b.toString(); }
  static GeneralPath rings(Scanner in) { GeneralPath g = new GeneralPath(GeneralPath.WIND_EVEN_ODD); int k = in.nextInt();
    while (k-- > 0) { int n = in.nextInt(); for (int i = 0; i < n; i++) { float x = (float) in.nextDouble(), y = (float) in.nextDouble(); if (i == 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); } return g; }
  public static void main(String[] a) { Scanner in = new Scanner(System.in).useLocale(java.util.Locale.ROOT);
    while (in.hasNext()) { String op = in.next(); double p = in.nextDouble(), q = in.nextDouble(), r = in.nextDouble();
      if (op.equals("oval")) { double h = in.nextDouble(); Shape s = based(new Ellipse2D.Double(p - 0.0004, q - 0.0004, r + 0.0008, h + 0.0008)); System.out.println(lines(s, bx, by)); continue; }
      Shape s = based(rings(in)); int x0 = bx, y0 = by, w0 = bw, h0 = bh; AffineTransform at = new AffineTransform();
      if (op.equals("turn")) { at.rotate(p * Math.PI / 180.0, q, r); at.translate(x0, y0); } else { at.scale(p, q); if (r == 0) at.translate(x0, y0); }
      Shape t = based(at.createTransformedShape(s)); System.out.println(lines(t, bx, by)); } }
}
