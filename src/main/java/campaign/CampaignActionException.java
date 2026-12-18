package campaign;

/**
 * A campaign or character action was refused. The message is safe to show to the caller;
 * {@link #status()} is the HTTP status the REST API answers with.
 */
public class CampaignActionException extends RuntimeException {

    private final int status;

    public CampaignActionException(int status, String message) {
        super(message);
        this.status = status;
    }

    public int status() {
        return status;
    }

    public static CampaignActionException notFound(String message) {
        return new CampaignActionException(404, message);
    }

    public static CampaignActionException forbidden(String message) {
        return new CampaignActionException(403, message);
    }

    public static CampaignActionException invalid(String message) {
        return new CampaignActionException(400, message);
    }

    public static CampaignActionException conflict(String message) {
        return new CampaignActionException(409, message);
    }
}
