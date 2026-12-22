import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long ax1 = sc.nextLong(), ay1 = sc.nextLong(), ax2 = sc.nextLong(), ay2 = sc.nextLong();
        long bx1 = sc.nextLong(), by1 = sc.nextLong(), bx2 = sc.nextLong(), by2 = sc.nextLong();
        long a = (ax2 - ax1) * (ay2 - ay1), b = (bx2 - bx1) * (by2 - by1);   // up to 4e18 each
        long w = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));       // overlap, or 0
        long h = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
        System.out.println(a - w * h + b);   // subtract before adding so no step passes 2^63
    }
}
